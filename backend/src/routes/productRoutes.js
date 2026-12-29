const express = require('express');
const productController = require('../controllers/productController');
const { authenticate, optionalAuthenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', optionalAuthenticate, productController.list);
router.get('/featured', productController.featured);
router.get('/popular', productController.popular);
router.get('/recommended', optionalAuthenticate, productController.recommended);
router.get('/admin/all', authenticate, requireAdmin, productController.adminList);
router.get('/:slug', optionalAuthenticate, productController.getBySlug);

router.post('/', authenticate, requireAdmin, productController.create);
router.put('/:id', authenticate, requireAdmin, productController.update);
router.delete('/:id', authenticate, requireAdmin, productController.remove);

module.exports = router;
