const express = require('express');
const adminController = require('../controllers/adminController');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate, requireAdmin);

router.get('/dashboard', adminController.dashboard);
router.get('/customers', adminController.customers);
router.get('/payments', adminController.payments);

module.exports = router;
