/**
 * Centralized error handler. Ensures no stack traces, SQL errors, or other
 * internal details ever reach the client -- only a safe, user-friendly message.
 */
function notFound(req, res) {
  res.status(404).json({ message: 'Resource not found.' });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error('[error]', err); // full detail stays server-side, in logs only

  const status = err.status || 500;
  const message =
    status === 500 ? 'Something went wrong on our end. Please try again shortly.' : err.message;

  res.status(status).json({ message });
}

class AppError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

module.exports = { notFound, errorHandler, AppError };
