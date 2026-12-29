const { db } = require('../config/db');
const { AppError } = require('../middleware/errorHandler');
const esewaService = require('../services/esewaService');
const { getOrderWithItems } = require('./orderController');
const analyticsService = require('../services/analyticsService');

const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

/** POST /api/payments/esewa/initiate  { orderId } -> form the frontend auto-submits to eSewa. */
function initiate(req, res, next) {
  try {
    const { orderId } = req.body;
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    if (!order) throw new AppError('Order not found.', 404);
    if (order.user_id !== req.user.id) throw new AppError('You do not have access to this order.', 403);
    if (order.payment_method !== 'esewa') throw new AppError('This order is not set up for eSewa payment.');
    if (order.payment_status === 'successful') throw new AppError('This order has already been paid for.');

    const form = esewaService.buildPaymentForm({
      orderId: order.id,
      orderNumber: order.order_number,
      amount: order.subtotal,
      deliveryCharge: order.delivery_charge,
    });

    // Tie the callback URLs to this specific order so success/failure handlers know which order to update.
    form.fields.success_url = `${form.fields.success_url}?order=${encodeURIComponent(order.order_number)}`;
    form.fields.failure_url = `${form.fields.failure_url}?order=${encodeURIComponent(order.order_number)}`;

    db.prepare(
      'INSERT INTO payments (order_id, payment_method, transaction_uuid, amount, status) VALUES (?, ?, ?, ?, ?)'
    ).run(order.id, 'esewa', form.fields.transaction_uuid, form.fields.total_amount, 'pending');

    res.json(form);
  } catch (err) {
    next(err);
  }
}

function finalizeSuccess(order, payment, { transactionId, raw, simulated }) {
  const txn = db.transaction(() => {
    db.prepare('UPDATE payments SET status = ?, transaction_id = ?, raw_response = ? WHERE id = ?').run(
      'successful',
      transactionId || null,
      JSON.stringify({ simulated: !!simulated, ...raw }),
      payment.id
    );
    db.prepare('UPDATE orders SET payment_status = ?, order_status = ? WHERE id = ?').run('successful', 'confirmed', order.id);

    const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
    const decrementStock = db.prepare('UPDATE products SET stock = stock - ?, sales_count = sales_count + ? WHERE id = ?');
    for (const item of items) {
      decrementStock.run(item.quantity, item.quantity, item.product_id);
    }
  });
  txn();
  analyticsService.track('order_success', order.user_id, { orderId: order.id, simulated: !!simulated });
}

function finalizeFailure(order, payment, { raw, reason }) {
  db.prepare('UPDATE payments SET status = ?, raw_response = ? WHERE id = ?').run(
    'failed',
    JSON.stringify({ reason, ...raw }),
    payment.id
  );
  db.prepare('UPDATE orders SET payment_status = ? WHERE id = ?').run('failed', order.id);
}

/** GET /api/payments/esewa/success?data=...&order=SM-... — eSewa redirects the browser here. */
async function success(req, res, next) {
  try {
    const { data, order: orderNumber } = req.query;
    const order = db.prepare('SELECT * FROM orders WHERE order_number = ?').get(orderNumber);
    if (!order) return res.redirect(`${CLIENT_URL}/order-failed?reason=order-not-found`);

    const payment = db.prepare('SELECT * FROM payments WHERE order_id = ? ORDER BY id DESC LIMIT 1').get(order.id);
    if (!payment) return res.redirect(`${CLIENT_URL}/order-failed?order=${orderNumber}&reason=no-payment-record`);

    const payload = esewaService.decodeCallbackPayload(data);

    if (!esewaService.verifyCallbackSignature(payload)) {
      finalizeFailure(order, payment, { raw: payload, reason: 'signature-mismatch' });
      return res.redirect(`${CLIENT_URL}/order-failed?order=${orderNumber}&reason=signature-mismatch`);
    }

    // Authoritative check: never trust the redirect payload alone.
    const status = await esewaService.verifyTransactionStatus({
      totalAmount: payload.total_amount,
      transactionUuid: payload.transaction_uuid,
    });

    if (status.status === 'COMPLETE') {
      finalizeSuccess(order, payment, { transactionId: payload.transaction_code, raw: payload, simulated: status.simulated });
      return res.redirect(`${CLIENT_URL}/order-confirmation/${orderNumber}`);
    }

    finalizeFailure(order, payment, { raw: { payload, status }, reason: 'not-complete' });
    return res.redirect(`${CLIENT_URL}/order-failed?order=${orderNumber}&reason=not-complete`);
  } catch (err) {
    next(err);
  }
}

/** GET /api/payments/esewa/failure?order=SM-... — eSewa redirects here when the user cancels or payment fails. */
function failure(req, res, next) {
  try {
    const { order: orderNumber } = req.query;
    const order = db.prepare('SELECT * FROM orders WHERE order_number = ?').get(orderNumber);
    if (order) {
      const payment = db.prepare('SELECT * FROM payments WHERE order_id = ? ORDER BY id DESC LIMIT 1').get(order.id);
      if (payment) finalizeFailure(order, payment, { raw: {}, reason: 'user-cancelled-or-gateway-failure' });
    }
    res.redirect(`${CLIENT_URL}/order-failed?order=${orderNumber || ''}&reason=cancelled`);
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/payments/esewa/simulate — only reachable when ESEWA_SIMULATION_MODE=true.
 * Stands in for eSewa's hosted payment page during offline classroom demos.
 * Clearly labelled as a simulation everywhere it is recorded (payments.raw_response).
 */
function simulate(req, res, next) {
  try {
    if (!esewaService.SIMULATION_MODE) {
      throw new AppError('Simulation mode is disabled. Configure real eSewa sandbox credentials instead.', 400);
    }
    const { transaction_uuid: transactionUuid, total_amount: totalAmount, outcome } = req.body;
    const payment = db.prepare('SELECT * FROM payments WHERE transaction_uuid = ?').get(transactionUuid);
    if (!payment) throw new AppError('Payment record not found for this transaction.', 404);
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(payment.order_id);

    if (outcome === 'fail') {
      finalizeFailure(order, payment, { raw: { totalAmount }, reason: 'simulated-failure' });
      return res.json({ redirect: `/order-failed?order=${order.order_number}&reason=simulated-failure` });
    }

    finalizeSuccess(order, payment, {
      transactionId: `SIMULATED-${transactionUuid}`,
      raw: { totalAmount },
      simulated: true,
    });
    res.json({ redirect: `/order-confirmation/${order.order_number}` });
  } catch (err) {
    next(err);
  }
}

module.exports = { initiate, success, failure, simulate };
