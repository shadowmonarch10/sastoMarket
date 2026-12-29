const { db } = require('../config/db');
const analyticsService = require('../services/analyticsService');

function dashboard(req, res, next) {
  try {
    res.json(analyticsService.summary());
  } catch (err) {
    next(err);
  }
}

function customers(req, res, next) {
  try {
    const rows = db
      .prepare(
        `SELECT u.id, u.name, u.email, u.phone, u.address, u.created_at,
                COUNT(o.id) as order_count, COALESCE(SUM(CASE WHEN o.payment_status = 'successful' THEN o.total ELSE 0 END), 0) as total_spent
         FROM users u LEFT JOIN orders o ON o.user_id = u.id
         WHERE u.role = 'customer'
         GROUP BY u.id ORDER BY u.created_at DESC`
      )
      .all();
    res.json({ customers: rows });
  } catch (err) {
    next(err);
  }
}

function payments(req, res, next) {
  try {
    const rows = db
      .prepare(
        `SELECT p.*, o.order_number, o.full_name, o.email
         FROM payments p JOIN orders o ON o.id = p.order_id
         ORDER BY p.created_at DESC`
      )
      .all();
    res.json({ payments: rows });
  } catch (err) {
    next(err);
  }
}

module.exports = { dashboard, customers, payments };
