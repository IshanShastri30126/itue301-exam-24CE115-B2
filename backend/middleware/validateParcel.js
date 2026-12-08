const ALLOWED_SERVICES = ['standard', 'express'];

/**
 * Validates the POST /api/v1/parcels request body before any database call.
 * Checks destinationCity (non-empty string), weightKg (finite number), and serviceType (allowed enum).
 */
const validateParcel = (req, res, next) => {
  const { destinationCity, weightKg, serviceType } = req.body || {};
  const errors = [];

  if (typeof destinationCity !== 'string' || destinationCity.trim().length === 0) {
    errors.push('destinationCity must be a non-empty string.');
  }

  if (typeof weightKg !== 'number' || Number.isNaN(weightKg) || !Number.isFinite(weightKg)) {
    errors.push('weightKg must be a valid number.');
  }

  if (serviceType !== undefined && !ALLOWED_SERVICES.includes(serviceType)) {
    errors.push("serviceType must be either 'standard' or 'express'.");
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors.join(' '),
      errors,
    });
  }

  return next();
};

module.exports = validateParcel;
