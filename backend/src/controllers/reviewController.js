const { db } = require('../config/db');
const { AppError } = require('../middleware/errorHandler');

function create(req, res, next) {
  try {
    const { productId, rating, comment } = req.body;
    if (!productId || !rating) throw new AppError('productId and rating are required.');
    if (rating < 1 || rating > 5) throw new AppError('Rating must be between 1 and 5.');

    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(productId);
    if (!product) throw new AppError('Product not found.', 404);

    db.prepare('INSERT INTO reviews (user_id, product_id, rating, comment) VALUES (?, ?, ?, ?)').run(
      req.user.id,
      productId,
      rating,
      (comment || '').slice(0, 1000) // basic guard against absurdly long input
    );

    const agg = db.prepare('SELECT AVG(rating) as avg, COUNT(*) as count FROM reviews WHERE product_id = ?').get(productId);
    db.prepare('UPDATE products SET rating = ?, rating_count = ? WHERE id = ?').run(
      Math.round(agg.avg * 10) / 10,
      agg.count,
      productId
    );

    res.status(201).json({ message: 'Review added.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { create };
