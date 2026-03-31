const { cache } = require('../config/redis');
const logger = require('../config/logger');

/**
 * Cache middleware — Caches GET responses
 * @param {number} ttl — TTL in seconds (default 5 min)
 * @param {function} keyFn — Custom key generator
 */
const cacheMiddleware = (ttl = 300, keyFn = null) => {
  return async (req, res, next) => {
    if (req.method !== 'GET') return next();

    const key = keyFn
      ? keyFn(req)
      : `cache:${req.originalUrl}`;

    try {
      const cached = await cache.get(key);
      if (cached) {
        logger.debug(`Cache HIT: ${key}`);
        return res.status(200).json(cached);
      }
    } catch (err) {
      logger.debug(`Cache error: ${err.message}`);
    }

    // Override res.json to capture response
    const originalJson = res.json.bind(res);
    res.json = (body) => {
      // Only cache successful responses
      if (res.statusCode >= 200 && res.statusCode < 300 && body.success !== false) {
        cache.set(key, body, ttl).catch(() => {});
      }
      return originalJson(body);
    };

    next();
  };
};

/**
 * Invalidate cache for a pattern
 */
const invalidateCache = (pattern) => {
  return async (req, res, next) => {
    const originalJson = res.json.bind(res);
    res.json = async (body) => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        await cache.delPattern(pattern);
        logger.debug(`Cache invalidated: ${pattern}`);
      }
      return originalJson(body);
    };
    next();
  };
};

module.exports = { cacheMiddleware, invalidateCache };
