/**
 * Rule-based product recommendation engine.
 *
 * Deliberately NOT machine learning -- just a few explicit, explainable
 * rules, kept in this one module so the algorithm can be swapped out later
 * (e.g. for a real ML model) without touching product/order controllers.
 */
const { db } = require('../config/db');

/** Same-category products, excluding the product itself. Used on product detail pages. */
function relatedProducts(productId, categoryId, limit = 4) {
  return db
    .prepare(
      `SELECT * FROM products WHERE category_id = ? AND id != ? ORDER BY sales_count DESC LIMIT ?`
    )
    .all(categoryId, productId, limit);
}

/** Best-selling products overall. Used for "Popular Products" on the homepage. */
function popularProducts(limit = 8) {
  return db.prepare(`SELECT * FROM products ORDER BY sales_count DESC LIMIT ?`).all(limit);
}

/** Hand-picked / flagged products. Used for "Featured Products". */
function featuredProducts(limit = 8) {
  return db.prepare(`SELECT * FROM products WHERE is_featured = 1 ORDER BY created_at DESC LIMIT ?`).all(limit);
}

/**
 * "Recommended for You": for a logged-in user, look at the categories they
 * have most viewed or most ordered, then surface top sellers from those
 * categories that they have not already bought. Falls back to popular
 * products for guests / users with no history.
 */
function personalizedRecommendations(userId, limit = 8) {
  if (!userId) return popularProducts(limit);

  const topCategories = db
    .prepare(
      `
      SELECT category_id, COUNT(*) as weight FROM (
        SELECT p.category_id FROM product_views v
        JOIN products p ON p.id = v.product_id
        WHERE v.user_id = ?
        UNION ALL
        SELECT p.category_id FROM order_items oi
        JOIN orders o ON o.id = oi.order_id
        JOIN products p ON p.id = oi.product_id
        WHERE o.user_id = ?
      )
      GROUP BY category_id
      ORDER BY weight DESC
      LIMIT 3
      `
    )
    .all(userId, userId);

  if (topCategories.length === 0) return popularProducts(limit);

  const categoryIds = topCategories.map((c) => c.category_id);
  const placeholders = categoryIds.map(() => '?').join(',');

  const alreadyBought = db
    .prepare(
      `SELECT DISTINCT oi.product_id FROM order_items oi
       JOIN orders o ON o.id = oi.order_id WHERE o.user_id = ?`
    )
    .all(userId)
    .map((r) => r.product_id);

  const excludePlaceholders = alreadyBought.length ? alreadyBought.map(() => '?').join(',') : null;

  const query = `
    SELECT * FROM products
    WHERE category_id IN (${placeholders})
    ${excludePlaceholders ? `AND id NOT IN (${excludePlaceholders})` : ''}
    ORDER BY sales_count DESC
    LIMIT ?
  `;

  const params = excludePlaceholders
    ? [...categoryIds, ...alreadyBought, limit]
    : [...categoryIds, limit];

  const results = db.prepare(query).all(...params);
  return results.length ? results : popularProducts(limit);
}

function recordView(userId, productId) {
  db.prepare(`INSERT INTO product_views (user_id, product_id) VALUES (?, ?)`).run(userId || null, productId);
}

module.exports = {
  relatedProducts,
  popularProducts,
  featuredProducts,
  personalizedRecommendations,
  recordView,
};
