const Redis = require('ioredis');
const config = require('./env');
const logger = require('./logger');

let redisClient = null;
let isConnected = false;

const createRedisClient = () => {
  const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

  try {
    redisClient = new Redis(redisUrl, {
      maxRetriesPerRequest: 3,
      retryStrategy(times) {
        if (times > 3) {
          logger.warn('Redis: Max retries reached, giving up');
          return null;
        }
        return Math.min(times * 200, 2000);
      },
      lazyConnect: true,
    });

    redisClient.on('connect', () => {
      isConnected = true;
      logger.info('✅ Redis connected');
    });

    redisClient.on('error', (err) => {
      isConnected = false;
      logger.warn(`Redis error: ${err.message}`);
    });

    redisClient.on('close', () => {
      isConnected = false;
    });

    // Try to connect (non-blocking)
    redisClient.connect().catch(() => {
      logger.warn('Redis: Connection failed, caching disabled');
    });
  } catch (error) {
    logger.warn('Redis: Init failed, caching disabled');
  }

  return redisClient;
};

// Cache helper with graceful fallback
const cache = {
  get: async (key) => {
    if (!isConnected || !redisClient) return null;
    try {
      const data = await redisClient.get(key);
      return data ? JSON.parse(data) : null;
    } catch (err) {
      logger.debug(`Cache miss (error): ${key}`);
      return null;
    }
  },

  set: async (key, value, ttlSeconds = 300) => {
    if (!isConnected || !redisClient) return false;
    try {
      await redisClient.setex(key, ttlSeconds, JSON.stringify(value));
      return true;
    } catch (err) {
      logger.debug(`Cache set failed: ${key}`);
      return false;
    }
  },

  del: async (key) => {
    if (!isConnected || !redisClient) return false;
    try {
      await redisClient.del(key);
      return true;
    } catch (err) {
      return false;
    }
  },

  delPattern: async (pattern) => {
    if (!isConnected || !redisClient) return false;
    try {
      const keys = await redisClient.keys(pattern);
      if (keys.length > 0) await redisClient.del(...keys);
      return true;
    } catch (err) {
      return false;
    }
  },

  isConnected: () => isConnected,
};

createRedisClient();

module.exports = { redisClient, cache };
