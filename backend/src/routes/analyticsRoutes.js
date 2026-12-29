const express = require('express');
const analyticsController = require('../controllers/analyticsController');
const { optionalAuthenticate } = require('../middleware/auth');

const router = express.Router();
router.post('/track', optionalAuthenticate, analyticsController.track);
module.exports = router;
