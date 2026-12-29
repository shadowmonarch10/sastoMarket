const slugify = require('slugify');
const { db } = require('../config/db');
const { AppError } = require('../middleware/errorHandler');
const recommendationService = require('../services/recommendationService');
const analyticsService = require('../services/analyticsService');

/**
 * GET /api/products
 * Supports search (?q=), category filter (?category=slug), price range
 * (?minPrice=&maxPrice=), availability (?inStock=true), sale (?onSale=true),
 * rating (?rating=)
 * and sorting (?sort=price_asc|price_desc|newest|popularity|rating).
 */
function list(req, res, next) {
  try {
    const { q, category, minPrice, maxPrice, inStock, onSale, rating, minRating, sort, page = 1, limit = 12 } = req.query;

    const where = [];
    const params = [];

    if (q) {
      where.push('(p.name LIKE ? OR p.description LIKE ? OR c.name LIKE ?)');
      params.push(`%${q}%`, `%${q}%`, `%${q}%`);
      analyticsService.track('search', req.user?.id, { query: q });
    }
    if (category) {
      where.push('c.slug = ?');
      params.push(category);
    }
    if (minPrice) {
      where.push('COALESCE(p.discount_price, p.price) >= ?');
      params.push(Number(minPrice));
    }
    if (maxPrice) {
      where.push('COALESCE(p.discount_price, p.price) <= ?');
      params.push(Number(maxPrice));
    }
    if (inStock === 'true') {
      where.push('p.stock > 0');
    }
    if (onSale === 'true') {
      where.push('p.discount_price IS NOT NULL AND p.discount_price < p.price');
    }
    if (rating || minRating) {
      const selectedRating = Number(rating || minRating);
      where.push('p.rating >= ?');
      params.push(selectedRating);
    }

    const sortMap = {
      price_asc: 'COALESCE(p.discount_price, p.price) ASC',
      price_desc: 'COALESCE(p.discount_price, p.price) DESC',
      newest: 'p.created_at DESC',
      popularity: 'p.sales_count DESC',
      rating: 'p.rating DESC',
    };
    const orderBy = sortMap[sort] || 'p.created_at DESC';

    const whereClause = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const offset = (Number(page) - 1) * Number(limit);

    const rows = db
      .prepare(
        `SELECT p.*, c.name as category_name, c.slug as category_slug
         FROM products p JOIN categories c ON c.id = p.category_id
         ${whereClause}
         ORDER BY ${orderBy}
         LIMIT ? OFFSET ?`
      )
      .all(...params, Number(limit), offset);

    const total = db
      .prepare(`SELECT COUNT(*) as c FROM products p JOIN categories c ON c.id = p.category_id ${whereClause}`)
      .get(...params).c;

    res.json({ products: rows, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    next(err);
  }
}

function getBySlug(req, res, next) {
  try {
    const product = db
      .prepare(
        `SELECT p.*, c.name as category_name, c.slug as category_slug
         FROM products p JOIN categories c ON c.id = p.category_id WHERE p.slug = ?`
      )
      .get(req.params.slug);

    if (!product) throw new AppError('Product not found.', 404);

    recommendationService.recordView(req.user?.id, product.id);
    analyticsService.track('product_view', req.user?.id, { productId: product.id });

    const related = recommendationService.relatedProducts(product.id, product.category_id);
    const reviews = db
      .prepare(
        `SELECT r.id, r.rating, r.comment, r.created_at, u.name as user_name
         FROM reviews r JOIN users u ON u.id = r.user_id WHERE r.product_id = ? ORDER BY r.created_at DESC`
      )
      .all(product.id);

    res.json({ product, related, reviews });
  } catch (err) {
    next(err);
  }
}

function featured(req, res, next) {
  try {
    res.json({ products: recommendationService.featuredProducts() });
  } catch (err) {
    next(err);
  }
}

function popular(req, res, next) {
  try {
    res.json({ products: recommendationService.popularProducts() });
  } catch (err) {
    next(err);
  }
}

function recommended(req, res, next) {
  try {
    res.json({ products: recommendationService.personalizedRecommendations(req.user?.id) });
  } catch (err) {
    next(err);
  }
}

// ---- Admin CRUD ----

function create(req, res, next) {
  try {
    const { name, description, price, discountPrice, categoryId, stock, image, rating } = req.body;
    if (!name || !price || !categoryId || stock === undefined) {
      throw new AppError('Name, price, category and stock are required.');
    }
    const slug = slugify(name, { lower: true, strict: true });
    const info = db
      .prepare(
        `INSERT INTO products (category_id, name, slug, description, price, discount_price, stock, image, rating)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(categoryId, name, slug, description || '', price, discountPrice || null, stock, image || '', rating || 0);

    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json({ product });
  } catch (err) {
    next(err);
  }
}

function update(req, res, next) {
  try {
    const { id } = req.params;
    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    if (!existing) throw new AppError('Product not found.', 404);

    const { name, description, price, discountPrice, categoryId, stock, image, rating, isFeatured } = req.body;
    const slug = name ? slugify(name, { lower: true, strict: true }) : existing.slug;

    db.prepare(
      `UPDATE products SET name=?, slug=?, description=?, price=?, discount_price=?, category_id=?, stock=?, image=?, rating=?, is_featured=?
       WHERE id = ?`
    ).run(
      name ?? existing.name,
      slug,
      description ?? existing.description,
      price ?? existing.price,
      discountPrice !== undefined ? discountPrice : existing.discount_price,
      categoryId ?? existing.category_id,
      stock ?? existing.stock,
      image ?? existing.image,
      rating ?? existing.rating,
      isFeatured !== undefined ? (isFeatured ? 1 : 0) : existing.is_featured,
      id
    );

    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    res.json({ product });
  } catch (err) {
    next(err);
  }
}

function remove(req, res, next) {
  try {
    const { id } = req.params;
    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    if (!existing) throw new AppError('Product not found.', 404);
    db.prepare('DELETE FROM products WHERE id = ?').run(id);
    res.json({ message: 'Product deleted.' });
  } catch (err) {
    next(err);
  }
}

function adminList(req, res, next) {
  try {
    const products = db
      .prepare(
        `SELECT p.*, c.name as category_name FROM products p JOIN categories c ON c.id = p.category_id ORDER BY p.created_at DESC`
      )
      .all();
    res.json({ products });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, getBySlug, featured, popular, recommended, create, update, remove, adminList };
