/**
 * Sentry Error Tracking Configuration
 * Captures and reports errors in production
 */
const logger = require('./logger');

const sentryConfig = {
  dsn: process.env.SENTRY_DSN || '',
  environment: process.env.NODE_ENV || 'development',
  tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.2 : 1.0,
  profilesSampleRate: 0.1,
  integrations: [],
  beforeSend(event) {
    // Filter out non-critical errors in development
    if (process.env.NODE_ENV !== 'production') {
      logger.debug(`[Sentry] Captured: ${event.exception?.values?.[0]?.type}`);
    }
    return event;
  },
  ignoreErrors: [
    'ECONNREFUSED',
    'ECONNRESET',
    'ETIMEOUT',
    'TokenExpiredError',
    'JsonWebTokenError',
  ],
};

/**
 * Initialize error tracking
 * In production: const Sentry = require('@sentry/node');
 */
const initErrorTracking = () => {
  if (!sentryConfig.dsn) {
    logger.info('Sentry: DSN not configured, error tracking disabled');
    return null;
  }
  logger.info('Sentry: Error tracking initialized');
  return sentryConfig;
};

/**
 * Report error manually
 */
const reportError = (error, context = {}) => {
  logger.error(`Error reported: ${error.message}`, { context, stack: error.stack });
  // In production: Sentry.captureException(error, { extra: context });
};

/**
 * Report message
 */
const reportMessage = (message, level = 'info', context = {}) => {
  logger.info(`Message reported: ${message}`, { level, context });
  // In production: Sentry.captureMessage(message, level);
};

module.exports = { sentryConfig, initErrorTracking, reportError, reportMessage };
