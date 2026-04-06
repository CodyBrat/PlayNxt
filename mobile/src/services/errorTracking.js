/**
 * Error Tracking Service for Mobile
 * Integrates with Sentry / Bugsnag for crash reporting
 */

const SENTRY_DSN = ''; // Set in production

const errorTracking = {
  /**
   * Initialize error tracking
   */
  init: () => {
    if (!SENTRY_DSN) {
      console.log('[ErrorTracking] Not configured, running in dev mode');
      return;
    }
    // In production:
    // Sentry.init({ dsn: SENTRY_DSN, tracesSampleRate: 0.2 });
    console.log('[ErrorTracking] Initialized');
  },

  /**
   * Capture an exception
   */
  captureException: (error, context = {}) => {
    console.error('[ErrorTracking] Exception:', error.message, context);
    // Sentry.captureException(error, { extra: context });
  },

  /**
   * Set user context for error reporting
   */
  setUser: (user) => {
    if (!user) {
      console.log('[ErrorTracking] User context cleared');
      // Sentry.setUser(null);
      return;
    }
    console.log('[ErrorTracking] User set:', user.email);
    // Sentry.setUser({ id: user._id, email: user.email });
  },

  /**
   * Log a breadcrumb for debugging
   */
  addBreadcrumb: (category, message, data = {}) => {
    console.log(`[Breadcrumb] ${category}: ${message}`, data);
    // Sentry.addBreadcrumb({ category, message, data, level: 'info' });
  },

  /**
   * Capture a message
   */
  captureMessage: (message, level = 'info') => {
    console.log(`[ErrorTracking] ${level}: ${message}`);
    // Sentry.captureMessage(message, level);
  },

  /**
   * Wrap a function with error boundary
   */
  wrap: (fn) => {
    return async (...args) => {
      try {
        return await fn(...args);
      } catch (error) {
        errorTracking.captureException(error, { args: JSON.stringify(args).slice(0, 500) });
        throw error;
      }
    };
  },
};

export default errorTracking;
