const { verifyToken } = require('../utils/jwt');
const { db } = require('../config/db');

/**
 * Reads the Bearer token, verifies it, and attaches req.user.
 * Rejects the request if the token is missing or invalid.
 */
function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: 'Authentication required. Please log in.' });
  }

  try {
    const payload = verifyToken(token);
    const user = db.prepare('SELECT id, name, email, phone, role, address FROM users WHERE id = ?').get(payload.id);
    if (!user) {
      return res.status(401).json({ message: 'Account no longer exists.' });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Session expired or invalid. Please log in again.' });
  }
}

/** Like authenticate(), but does not fail the request if no/invalid token is present. */
function optionalAuthenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next();
  try {
    const payload = verifyToken(token);
    const user = db.prepare('SELECT id, name, email, phone, role, address FROM users WHERE id = ?').get(payload.id);
    if (user) req.user = user;
  } catch (_) {
    // ignore invalid token for optional auth
  }
  next();
}

/** Role-based access control: only allows admins through. Use after authenticate(). */
function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required.' });
  }
  next();
}

module.exports = { authenticate, optionalAuthenticate, requireAdmin };
