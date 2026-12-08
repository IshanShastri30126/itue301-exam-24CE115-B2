const Hub = require('../models/Hub');
const cache = require('../config/cache');

const HUBS_CACHE_KEY = 'hubs:all';

/**
 * GET /api/v1/hubs
 * Returns all hubs, served from node-cache (60s TTL) when available.
 * Sets X-Cache header to HIT or MISS.
 */
const getHubs = async (req, res, next) => {
  try {
    const cachedHubs = cache.get(HUBS_CACHE_KEY);
    if (cachedHubs) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        hubs: cachedHubs,
      });
    }

    const hubs = await Hub.find().sort({ name: 1 }).lean();
    cache.set(HUBS_CACHE_KEY, hubs, 60);
    res.set('X-Cache', 'MISS');

    return res.status(200).json({
      success: true,
      hubs,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /api/v1/hubs
 * Admin-only: creates a new hub location and invalidates the hubs cache.
 */
const createHub = async (req, res, next) => {
  try {
    const { name, city, pincode, isOperational = true } = req.body || {};
    const hub = await Hub.create({
      name,
      city,
      pincode,
      isOperational: Boolean(isOperational),
    });

    cache.del(HUBS_CACHE_KEY);

    return res.status(201).json({
      success: true,
      hub,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * PATCH /api/v1/hubs/:id
 * Agent/Admin: toggles isOperational on a hub and invalidates the hubs cache.
 */
const toggleHubOperational = async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found.',
      });
    }

    hub.isOperational =
      typeof req.body?.isOperational === 'boolean'
        ? req.body.isOperational
        : !hub.isOperational;

    await hub.save();
    cache.del(HUBS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      hub,
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = { getHubs, createHub, toggleHubOperational };
