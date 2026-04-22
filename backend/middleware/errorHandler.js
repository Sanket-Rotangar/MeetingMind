/**
 * middleware/errorHandler.js
 * ─────────────────────────────────────────────────
 * Global Express error handler.
 * Catches all errors (thrown or forwarded via next(err))
 * and returns a consistent JSON error response.
 *
 * In dev mode: includes full stack trace.
 * In prod mode: hides internals, shows only message.
 */

const { NODE_ENV } = require('../config/env');

// Custom error class for controller/service-level errors
class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true; // distinguishes expected vs unexpected errors
    Error.captureStackTrace(this, this.constructor);
  }
}

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, _next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';

  console.error(`\n❌  [${req.method}] ${req.originalUrl} → ${statusCode}`);
  console.error(`   ${message}`);
  if (NODE_ENV === 'development') {
    console.error(err.stack);
  }

  res.status(statusCode).json({
    success: false,
    error: message,
    ...(NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = { errorHandler, AppError };
