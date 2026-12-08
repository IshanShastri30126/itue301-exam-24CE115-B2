const NodeCache = require('node-cache');

/**
 * Shared in-memory cache instance with a 60-second default TTL.
 * Used for caching frequently read hub listings (`hubs:all`).
 */
const cache = new NodeCache({ stdTTL: 60, checkperiod: 120 });

module.exports = cache;
