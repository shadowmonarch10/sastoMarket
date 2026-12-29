const express = require('express');
const rateLimit = require('express-rate-limit');
const assistantController = require('../controllers/assistantController');
const { optionalAuthenticate } = require('../middleware/auth');

const router = express.Router();
const rateLimitMessage = { message: 'Please wait a moment before sending another message.' };

const guestLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  skip: (req) => Boolean(req.user),
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitMessage,
});

const accountLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  keyGenerator: (req) => `user:${req.user.id}`,
  skip: (req) => !req.user,
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitMessage,
});

router.post('/chat', optionalAuthenticate, guestLimiter, accountLimiter, assistantController.chat);

module.exports = router;
