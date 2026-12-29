const slugify = require('slugify');
const { db } = require('../config/db');
const { AppError } = require('../middleware/errorHandler');

function list(req, res, next) {
  try {
    const categories = db
      .prepare(
        `SELECT c.*, COUNT(p.id) as product_count
         FROM categories c LEFT JOIN products p ON p.category_id = c.id
         GROUP BY c.id ORDER BY c.name ASC`
      )
      .all();
    res.json({ categories });
  } catch (err) {
    next(err);
  }
}

function create(req, res, next) {
  try {
    const { name, description, image } = req.body;
    if (!name) throw new AppError('Category name is required.');
    const slug = slugify(name, { lower: true, strict: true });

    const existing = db.prepare('SELECT id FROM categories WHERE slug = ?').get(slug);
    if (existing) throw new AppError('A category with this name already exists.');

    const info = db
      .prepare('INSERT INTO categories (name, slug, description, image) VALUES (?, ?, ?, ?)')
      .run(name, slug, description || '', image || '');

    const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json({ category });
  } catch (err) {
    next(err);
  }
}

function update(req, res, next) {
  try {
    const { id } = req.params;
    const existing = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
    if (!existing) throw new AppError('Category not found.', 404);

    const { name, description, image } = req.body;
    const slug = name ? slugify(name, { lower: true, strict: true }) : existing.slug;

    db.prepare('UPDATE categories SET name=?, slug=?, description=?, image=? WHERE id = ?').run(
      name ?? existing.name,
      slug,
      description ?? existing.description,
      image ?? existing.image,
      id
    );

    const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
    res.json({ category });
  } catch (err) {
    next(err);
  }
}

/** Refuses to delete a category that still has products, to avoid orphaned/invalid references. */
function remove(req, res, next) {
  try {
    const { id } = req.params;
    const existing = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
    if (!existing) throw new AppError('Category not found.', 404);

    const productCount = db.prepare('SELECT COUNT(*) as c FROM products WHERE category_id = ?').get(id).c;
    if (productCount > 0) {
      throw new AppError(
        `Cannot delete "${existing.name}" -- ${productCount} product(s) still use it. Reassign or delete those products first.`
      );
    }

    db.prepare('DELETE FROM categories WHERE id = ?').run(id);
    res.json({ message: 'Category deleted.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, create, update, remove };
