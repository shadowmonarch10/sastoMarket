/**
 * Minimal first-party analytics: every event is a row in analytics_events.
 * No third-party trackers are required to run the app; if a Google Analytics
 * ID is set via VITE_GA_ID (frontend env), the frontend also sends events
 * there, but nothing here depends on that.
 */
const { db } = require('../config/db');

const ALLOWED_EVENTS = new Set([
  'page_view',
  'product_view',
  'search',
  'add_to_cart',
  'checkout_started',
  'order_success',
]);

function track(eventType, userId, metadata = {}) {
  if (!ALLOWED_EVENTS.has(eventType)) return;
  db.prepare(`INSERT INTO analytics_events (event_type, user_id, metadata) VALUES (?, ?, ?)`).run(
    eventType,
    userId || null,
    JSON.stringify(metadata || {})
  );
}

function summary() {
  const totalSales = db.prepare(`SELECT COALESCE(SUM(total),0) as v FROM orders WHERE payment_status = 'successful'`).get().v;
  const totalOrders = db.prepare(`SELECT COUNT(*) as v FROM orders`).get().v;
  const totalUsers = db.prepare(`SELECT COUNT(*) as v FROM users WHERE role = 'customer'`).get().v;
  const totalProducts = db.prepare(`SELECT COUNT(*) as v FROM products`).get().v;
  const pendingOrders = db.prepare(`SELECT COUNT(*) as v FROM orders WHERE order_status = 'pending'`).get().v;
  const deliveredOrders = db.prepare(`SELECT COUNT(*) as v FROM orders WHERE order_status = 'delivered'`).get().v;

  const mostViewed = db
    .prepare(
      `SELECT p.id, p.name, COUNT(v.id) as views FROM product_views v
       JOIN products p ON p.id = v.product_id GROUP BY p.id ORDER BY views DESC LIMIT 5`
    )
    .all();

  const popular = db.prepare(`SELECT id, name, sales_count FROM products ORDER BY sales_count DESC LIMIT 5`).all();

  const salesOverTime = db
    .prepare(
      `SELECT date(created_at) as day, SUM(total) as sales FROM orders
       WHERE payment_status = 'successful' GROUP BY day ORDER BY day DESC LIMIT 14`
    )
    .all();

  const ordersByStatus = db
    .prepare(`SELECT order_status as status, COUNT(*) as count FROM orders GROUP BY order_status`)
    .all();

  return {
    totalSales,
    totalOrders,
    totalUsers,
    totalProducts,
    pendingOrders,
    deliveredOrders,
    mostViewed,
    popular,
    salesOverTime,
    ordersByStatus,
  };
}

module.exports = { track, summary };
