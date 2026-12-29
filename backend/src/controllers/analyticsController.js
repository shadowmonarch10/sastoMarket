const analyticsService = require('../services/analyticsService');

function track(req, res, next) {
  try {
    const { eventType, metadata } = req.body;
    analyticsService.track(eventType, req.user?.id, metadata);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

module.exports = { track };
