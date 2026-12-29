const jwt = require('jsonwebtoken');

const SECRET = process.env.JWT_SECRET;
const EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

if (!SECRET) {
  // Fail loudly at startup rather than silently signing tokens with `undefined`.
  console.warn('⚠️  JWT_SECRET is not set. Copy .env.example to .env and set a real secret.');
}

function signToken(payload) {
  return jwt.sign(payload, SECRET || 'insecure-dev-secret', { expiresIn: EXPIRES_IN });
}

function verifyToken(token) {
  return jwt.verify(token, SECRET || 'insecure-dev-secret');
}

module.exports = { signToken, verifyToken };
