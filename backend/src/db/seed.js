/**
 * Seed script: creates the schema (if needed) and populates demo data:
 * - 1 admin account, 1 customer account (see README "Demo accounts")
 * - 5 categories
 * - 16 products spread across all categories
 *
 * Run with: npm run seed
 * Safe to re-run: it wipes and recreates all tables first.
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const slugify = require('slugify');
const { db, initSchema } = require('../config/db');

function reset() {
  db.exec(`
    DROP TABLE IF EXISTS analytics_events;
    DROP TABLE IF EXISTS reviews;
    DROP TABLE IF EXISTS product_views;
    DROP TABLE IF EXISTS payments;
    DROP TABLE IF EXISTS order_items;
    DROP TABLE IF EXISTS orders;
    DROP TABLE IF EXISTS cart_items;
    DROP TABLE IF EXISTS cart;
    DROP TABLE IF EXISTS products;
    DROP TABLE IF EXISTS categories;
    DROP TABLE IF EXISTS users;
  `);
  initSchema();
}

function seed() {
  reset();

  const DEMO_PASSWORD = 'Demo@1234'; // documented demo password, see README
  const hash = bcrypt.hashSync(DEMO_PASSWORD, 10);

  const insertUser = db.prepare(`
    INSERT INTO users (name, email, phone, password, role, address)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  insertUser.run('Sasto Admin', 'admin@sastomarket.com', '9800000000', hash, 'admin', 'Kathmandu, Nepal');
  insertUser.run('Demo Customer', 'customer@sastomarket.com', '9811111111', hash, 'customer', 'Pokhara, Nepal');
  const maya = insertUser.run('Maya Shrestha (fictional)', 'maya.review@example.com', '9812345601', hash, 'customer', 'Lalitpur, Nepal');
  const rojan = insertUser.run('Rojan Gurung (fictional)', 'rojan.review@example.com', '9812345602', hash, 'customer', 'Pokhara, Nepal');

  const categories = [
    { name: 'Electronics', description: 'Gadgets, audio and everyday electronics.', image: '/images/categories/electronics.jpg' },
    { name: 'Fashion', description: 'Clothing and everyday wear for men and women.', image: '/images/categories/fashion.jpg' },
    { name: 'Home & Kitchen', description: 'Appliances and essentials for the home.', image: '/images/categories/home-kitchen.jpg' },
    { name: 'Beauty', description: 'Skincare, grooming and personal care.', image: '/images/categories/beauty.jpg' },
    { name: 'Accessories', description: 'Bags, watches and everyday carry.', image: '/images/categories/accessories.jpg' },
  ];

  const insertCategory = db.prepare(`
    INSERT INTO categories (name, slug, description, image) VALUES (?, ?, ?, ?)
  `);
  const categoryIds = {};
  for (const c of categories) {
    const slug = slugify(c.name, { lower: true });
    const info = insertCategory.run(c.name, slug, c.description, c.image);
    categoryIds[c.name] = info.lastInsertRowid;
  }

  const products = [
    { name: 'Wireless Bluetooth Headphones', category: 'Electronics', price: 2499, discount: 2199, stock: 40, rating: 4.4, featured: 1, sales: 58 },
    { name: 'Mechanical Keyboard RGB', category: 'Electronics', price: 4999, discount: null, stock: 25, rating: 4.6, featured: 1, sales: 33 },
    { name: 'Smart LED Desk Lamp', category: 'Home & Kitchen', price: 2199, discount: 1899, stock: 30, rating: 4.2, featured: 1, sales: 21 },
    { name: 'Casual Hoodie', category: 'Fashion', price: 1799, discount: null, stock: 60, rating: 4.1, featured: 0, sales: 47 },
    { name: '20000mAh Power Bank', category: 'Electronics', price: 1999, discount: 1699, stock: 50, rating: 4.3, featured: 0, sales: 62 },
    { name: 'Noise Cancelling Earbuds', category: 'Electronics', price: 3499, discount: 2999, stock: 20, rating: 4.5, featured: 1, sales: 40 },
    { name: 'Non-Stick Cookware Set (5pc)', category: 'Home & Kitchen', price: 3299, discount: null, stock: 18, rating: 4.0, featured: 0, sales: 15 },
    { name: 'Electric Kettle 1.8L', category: 'Home & Kitchen', price: 1499, discount: 1299, stock: 35, rating: 4.3, featured: 0, sales: 29 },
    { name: 'Denim Jacket', category: 'Fashion', price: 2899, discount: null, stock: 22, rating: 4.0, featured: 0, sales: 12 },
    { name: 'Cotton Kurta Set', category: 'Fashion', price: 2299, discount: 1999, stock: 28, rating: 4.2, featured: 0, sales: 19 },
    { name: 'Herbal Face Wash 100ml', category: 'Beauty', price: 349, discount: null, stock: 100, rating: 4.1, featured: 0, sales: 71 },
    { name: 'Vitamin C Serum 30ml', category: 'Beauty', price: 899, discount: 749, stock: 45, rating: 4.4, featured: 1, sales: 54 },
    { name: 'Trimmer & Grooming Kit', category: 'Beauty', price: 1599, discount: null, stock: 32, rating: 4.0, featured: 0, sales: 18 },
    { name: 'Leather Wallet', category: 'Accessories', price: 999, discount: 849, stock: 55, rating: 4.3, featured: 0, sales: 38 },
    { name: 'Analog Wrist Watch', category: 'Accessories', price: 2799, discount: null, stock: 24, rating: 4.2, featured: 0, sales: 27 },
    { name: 'Canvas Backpack 30L', category: 'Accessories', price: 2199, discount: 1899, stock: 33, rating: 4.5, featured: 1, sales: 44 },
  ];

  const insertProduct = db.prepare(`
    INSERT INTO products
      (category_id, name, slug, description, price, discount_price, stock, image, rating, rating_count, is_featured, sales_count)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const p of products) {
    const slug = slugify(p.name, { lower: true, strict: true });
    insertProduct.run(
      categoryIds[p.category],
      p.name,
      slug,
      `${p.name} - a quality product from SastoMarket's ${p.category} collection. Great value, reliable stock, and fast delivery across Nepal.`,
      p.price,
      p.discount,
      p.stock,
      `/images/products/${slug}.jpg`,
      p.rating,
      Math.round(p.sales / 2),
      p.featured,
      p.sales
    );
  }

  const insertReview = db.prepare('INSERT INTO reviews (user_id, product_id, rating, comment) VALUES (?, ?, ?, ?)');
  const headphones = db.prepare('SELECT id FROM products WHERE slug = ?').get('wireless-bluetooth-headphones');
  const kurta = db.prepare('SELECT id FROM products WHERE slug = ?').get('cotton-kurta-set');
  insertReview.run(maya.lastInsertRowid, headphones.id, 5, 'Maya says: The sound is clear on the bus, and the case survived a very crowded Ratna Park morning.');
  insertReview.run(rojan.lastInsertRowid, kurta.id, 4, 'Rojan says: The fabric feels comfortable in Pokhara weather, and the colour is exactly as pictured.');

  console.log('✅ Seed complete.');
  console.log('Demo admin login:    admin@sastomarket.com / ' + DEMO_PASSWORD);
  console.log('Demo customer login: customer@sastomarket.com / ' + DEMO_PASSWORD);
}

seed();
