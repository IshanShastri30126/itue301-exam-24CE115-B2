/**
 * Global error handler middleware.
 * Maps Mongoose errors (ValidationError, duplicate key 11000, CastError) to clean JSON
 * without exposing stack traces.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: errors.join('; '),
      errors,
    });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    const message =
      field === 'email'
        ? 'An account with this email is already registered.'
        : `Duplicate value for ${field}.`;
    return res.status(409).json({
      success: false,
      message,
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path || 'ID'} format.`,
    });
  }

  const statusCode = err.statusCode || 500;
  const message =
    statusCode >= 500 ? 'Internal server error.' : err.message || 'Request failed.';

  if (statusCode >= 500) {
    console.error(`[ERROR] ${err.message}`);
  }

  return res.status(statusCode).json({
    success: false,
    message,
  });
};

module.exports = errorHandler;
