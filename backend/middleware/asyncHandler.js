/**
 * middleware/asyncHandler.js
 * ─────────────────────────────────────────────────
 * Wraps async route handlers so thrown errors are
 * forwarded to Express's error handling middleware
 * instead of causing unhandled promise rejections.
 *
 * Usage:  router.get('/path', asyncHandler(async (req, res) => { ... }))
 */

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
