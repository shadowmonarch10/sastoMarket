const express = require('express');
const orderController = require('../controllers/orderController');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.post('/', authenticate, orderController.create);
router.get('/mine', authenticate, orderController.myOrders);
router.get('/number/:orderNumber', authenticate, orderController.getByOrderNumber);
router.get('/:id', authenticate, orderController.getOne);

router.get('/admin/all', authenticate, requireAdmin, orderController.adminList);
router.put('/admin/:id/status', authenticate, requireAdmin, orderController.updateStatus);

module.exports = router;
