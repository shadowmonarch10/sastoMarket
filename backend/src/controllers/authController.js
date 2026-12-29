const bcrypt = require('bcryptjs');
const { db } = require('../config/db');
const { signToken } = require('../utils/jwt');
const { AppError } = require('../middleware/errorHandler');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[9][6-8]\d{8}$/; // Nepali mobile numbers: 98xxxxxxxx / 97xxxxxxxx / 96xxxxxxxx

function sanitizeUser(user) {
  const { password, ...rest } = user;
  return rest;
}

async function register(req, res, next) {
  try {
    const { name, email, phone, password, confirmPassword, address } = req.body;

    if (!name || !email || !phone || !password || !confirmPassword || !address) {
      throw new AppError('All fields are required.');
    }
    if (!EMAIL_RE.test(email)) throw new AppError('Please enter a valid email address.');
    if (!PHONE_RE.test(phone)) throw new AppError('Please enter a valid Nepali phone number (e.g. 98XXXXXXXX).');
    if (password.length < 8) throw new AppError('Password must be at least 8 characters long.');
    if (password !== confirmPassword) throw new AppError('Passwords do not match.');

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase());
    if (existing) throw new AppError('An account with this email already exists.');

    const hash = await bcrypt.hash(password, 10);
    const info = db
      .prepare('INSERT INTO users (name, email, phone, password, role, address) VALUES (?, ?, ?, ?, ?, ?)')
      .run(name.trim(), email.toLowerCase(), phone, hash, 'customer', address.trim());

    const user = db.prepare('SELECT id, name, email, phone, role, address FROM users WHERE id = ?').get(info.lastInsertRowid);
    const token = signToken({ id: user.id, role: user.role });

    res.status(201).json({ token, user });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) throw new AppError('Email and password are required.');

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase());
    if (!user) throw new AppError('Invalid email or password.', 401);

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) throw new AppError('Invalid email or password.', 401);

    const token = signToken({ id: user.id, role: user.role });
    res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
}

function me(req, res) {
  res.json({ user: req.user });
}

function updateProfile(req, res, next) {
  try {
    const { name, phone, address } = req.body;
    db.prepare('UPDATE users SET name = COALESCE(?, name), phone = COALESCE(?, phone), address = COALESCE(?, address) WHERE id = ?').run(
      name || null,
      phone || null,
      address || null,
      req.user.id
    );
    const user = db.prepare('SELECT id, name, email, phone, role, address FROM users WHERE id = ?').get(req.user.id);
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, me, updateProfile };
