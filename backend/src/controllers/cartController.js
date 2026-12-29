const { db } = require('../config/db');
const { AppError } = require('../middleware/errorHandler');
const analyticsService = require('../services/analyticsService');

const DELIVERY_CHARGE = 100; // flat NPR delivery charge, see README for how to change this

function getOrCreateCart(userId) {
  let cart = db.prepare('SELECT * FROM cart WHERE user_id = ?').get(userId);
  if (!cart) {
    const info = db.prepare('INSERT INTO cart (user_id) VALUES (?)').run(userId);
    cart = { id: info.lastInsertRowid, user_id: userId };
  }
  return cart;
}

function buildCartResponse(cartId) {
  const items = db
    .prepare(
      `SELECT ci.id as cart_item_id, ci.quantity, p.id as product_id, p.name, p.slug, p.image, p.price, p.discount_price, p.stock
       FROM cart_items ci JOIN products p ON p.id = ci.product_id WHERE ci.cart_id = ?`
    )
    .all(cartId);

  const subtotal = items.reduce((sum, i) => sum + (i.discount_price ?? i.price) * i.quantity, 0);
  const deliveryCharge = items.length ? DELIVERY_CHARGE : 0;

  return {
    items,
    itemCount: items.reduce((n, i) => n + i.quantity, 0),
    subtotal,
    deliveryCharge,
    total: subtotal + deliveryCharge,
  };
}

function view(req, res, next) {
  try {
    const cart = getOrCreateCart(req.user.id);
    res.json(buildCartResponse(cart.id));
  } catch (err) {
    next(err);
  }
}

function addItem(req, res, next) {
  try {
    const { productId, quantity = 1 } = req.body;
    if (!productId) throw new AppError('productId is required.');

    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(productId);
    if (!product) throw new AppError('Product not found.', 404);

    const cart = getOrCreateCart(req.user.id);
    const existingItem = db.prepare('SELECT * FROM cart_items WHERE cart_id = ? AND product_id = ?').get(cart.id, productId);
    const desiredQty = (existingItem?.quantity || 0) + Number(quantity);

    if (desiredQty > product.stock) {
      throw new AppError(`Only ${product.stock} unit(s) of "${product.name}" are available in stock.`);
    }

    if (existingItem) {
      db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(desiredQty, existingItem.id);
    } else {
      db.prepare('INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (?, ?, ?)').run(cart.id, productId, quantity);
    }

    analyticsService.track('add_to_cart', req.user.id, { productId });
    res.status(201).json(buildCartResponse(cart.id));
  } catch (err) {
    next(err);
  }
}

function updateItem(req, res, next) {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;
    if (!quantity || quantity < 1) throw new AppError('Quantity must be at least 1.');

    const cart = getOrCreateCart(req.user.id);
    const item = db.prepare('SELECT * FROM cart_items WHERE id = ? AND cart_id = ?').get(itemId, cart.id);
    if (!item) throw new AppError('Cart item not found.', 404);

    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(item.product_id);
    if (quantity > product.stock) {
      throw new AppError(`Only ${product.stock} unit(s) of "${product.name}" are available in stock.`);
    }

    db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(quantity, itemId);
    res.json(buildCartResponse(cart.id));
  } catch (err) {
    next(err);
  }
}

function removeItem(req, res, next) {
  try {
    const { itemId } = req.params;
    const cart = getOrCreateCart(req.user.id);
    db.prepare('DELETE FROM cart_items WHERE id = ? AND cart_id = ?').run(itemId, cart.id);
    res.json(buildCartResponse(cart.id));
  } catch (err) {
    next(err);
  }
}

module.exports = { view, addItem, updateItem, removeItem, getOrCreateCart, buildCartResponse, DELIVERY_CHARGE };
