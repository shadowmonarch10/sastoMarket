const express = require('express');
const paymentController = require('../controllers/paymentController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.post('/esewa/initiate', authenticate, paymentController.initiate);
// success/failure are hit by a full-page browser redirect from eSewa, so no auth header is present.
router.get('/esewa/success', paymentController.success);
router.get('/esewa/failure', paymentController.failure);
// simulate is posted directly by the frontend's auto-submitting form in simulation mode.
router.post('/esewa/simulate', paymentController.simulate);

module.exports = router;
