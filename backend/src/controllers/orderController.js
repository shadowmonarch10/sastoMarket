const { db } = require('../config/db');
const { AppError } = require('../middleware/errorHandler');
const cartController = require('./cartController');
const analyticsService = require('../services/analyticsService');

const VALID_ORDER_STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

function generateOrderNumber(id) {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  return `SM-${date}-${String(id).padStart(4, '0')}`;
}

/**
 * POST /api/orders — creates an order from the current cart + shipping info.
 * For "esewa": order stays pending/pending; stock is untouched until payment
 * is verified (see paymentController). For "cod": the order is confirmed
 * immediately and stock is reduced now, since there is no online payment step.
 */
function create(req, res, next) {
  try {
    const { fullName, phone, email, province, district, city, address, postalCode, paymentMethod } = req.body;

    if (!fullName || !phone || !email || !address) {
      throw new AppError('Full name, phone, email and address are required for checkout.');
    }
    if (!['esewa', 'cod'].includes(paymentMethod)) {
      throw new AppError('Please choose a valid payment method.');
    }

    const cart = cartController.getOrCreateCart(req.user.id);
    const cartData = cartController.buildCartResponse(cart.id);

    if (cartData.items.length === 0) {
      throw new AppError('Your cart is empty.');
    }

    // Re-validate stock right before creating the order (it may have changed since add-to-cart).
    for (const item of cartData.items) {
      if (item.quantity > item.stock) {
        throw new AppError(`"${item.name}" only has ${item.stock} unit(s) left in stock.`);
      }
    }

    const txn = db.transaction(() => {
      const orderInfo = db
        .prepare(
          `INSERT INTO orders
            (order_number, user_id, subtotal, delivery_charge, total, full_name, phone, email, province, district, city, address, postal_code, payment_method, payment_status, order_status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          'TEMP',
          req.user.id,
          cartData.subtotal,
          cartData.deliveryCharge,
          cartData.total,
          fullName,
          phone,
          email,
          province || '',
          district || '',
          city || '',
          address,
          postalCode || '',
          paymentMethod,
          'pending',
          'pending'
        );

      const orderId = orderInfo.lastInsertRowid;
      const orderNumber = generateOrderNumber(orderId);
      db.prepare('UPDATE orders SET order_number = ? WHERE id = ?').run(orderNumber, orderId);

      const insertItem = db.prepare(
        'INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (?, ?, ?, ?, ?)'
      );
      for (const item of cartData.items) {
        insertItem.run(orderId, item.product_id, item.name, item.quantity, item.discount_price ?? item.price);
      }

      if (paymentMethod === 'cod') {
        // Confirmed immediately; stock reserved now since it's a firm order.
        const decrementStock = db.prepare('UPDATE products SET stock = stock - ?, sales_count = sales_count + ? WHERE id = ?');
        for (const item of cartData.items) {
          decrementStock.run(item.quantity, item.quantity, item.product_id);
        }
        db.prepare('UPDATE orders SET order_status = ? WHERE id = ?').run('confirmed', orderId);
        db.prepare('INSERT INTO payments (order_id, payment_method, amount, status) VALUES (?, ?, ?, ?)').run(
          orderId,
          'cod',
          cartData.total,
          'pending'
        );
      }

      // Clear the cart now that the order has captured its contents.
      db.prepare('DELETE FROM cart_items WHERE cart_id = ?').run(cart.id);

      return db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    });

    const order = txn();
    analyticsService.track('checkout_started', req.user.id, { orderId: order.id, paymentMethod });
    if (paymentMethod === 'cod') {
      analyticsService.track('order_success', req.user.id, { orderId: order.id });
    }

    res.status(201).json({ order });
  } catch (err) {
    next(err);
  }
}

function getOrderWithItems(orderId) {
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  if (!order) return null;
  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(orderId);
  const payment = db.prepare('SELECT * FROM payments WHERE order_id = ? ORDER BY id DESC LIMIT 1').get(orderId);
  return { ...order, items, payment };
}

function myOrders(req, res, next) {
  try {
    const orders = db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC').all(req.user.id);
    res.json({ orders });
  } catch (err) {
    next(err);
  }
}

function getOne(req, res, next) {
  try {
    const order = getOrderWithItems(req.params.id);
    if (!order) throw new AppError('Order not found.', 404);
    if (order.user_id !== req.user.id && req.user.role !== 'admin') {
      throw new AppError('You do not have access to this order.', 403);
    }
    res.json({ order });
  } catch (err) {
    next(err);
  }
}

function getByOrderNumber(req, res, next) {
  try {
    const base = db.prepare('SELECT id FROM orders WHERE order_number = ?').get(req.params.orderNumber);
    if (!base) throw new AppError('Order not found.', 404);
    const order = getOrderWithItems(base.id);
    if (order.user_id !== req.user.id && req.user.role !== 'admin') {
      throw new AppError('You do not have access to this order.', 403);
    }
    res.json({ order });
  } catch (err) {
    next(err);
  }
}

// ---- Admin ----

function adminList(req, res, next) {
  try {
    const { status, q } = req.query;
    const where = [];
    const params = [];
    if (status) {
      where.push('order_status = ?');
      params.push(status);
    }
    if (q) {
      where.push('(order_number LIKE ? OR full_name LIKE ? OR email LIKE ?)');
      params.push(`%${q}%`, `%${q}%`, `%${q}%`);
    }
    const whereClause = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const orders = db.prepare(`SELECT * FROM orders ${whereClause} ORDER BY created_at DESC`).all(...params);
    res.json({ orders });
  } catch (err) {
    next(err);
  }
}

function updateStatus(req, res, next) {
  try {
    const { status } = req.body;
    if (!VALID_ORDER_STATUSES.includes(status)) throw new AppError('Invalid order status.');
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
    if (!order) throw new AppError('Order not found.', 404);
    db.prepare('UPDATE orders SET order_status = ? WHERE id = ?').run(status, req.params.id);
    res.json({ order: getOrderWithItems(req.params.id) });
  } catch (err) {
    next(err);
  }
}

module.exports = { create, myOrders, getOne, getByOrderNumber, adminList, updateStatus, getOrderWithItems, generateOrderNumber };
