const logger = require('../config/logger');

/**
 * Analytics Event Types
 */
const EVENTS = {
  // User events
  USER_REGISTERED: 'user.registered',
  USER_LOGGED_IN: 'user.logged_in',
  USER_UPDATED_PROFILE: 'user.updated_profile',

  // Product events
  PRODUCT_VIEWED: 'product.viewed',
  PRODUCT_SEARCHED: 'product.searched',
  PRODUCT_ADDED_TO_WISHLIST: 'product.added_to_wishlist',

  // Cart events
  CART_ITEM_ADDED: 'cart.item_added',
  CART_ITEM_REMOVED: 'cart.item_removed',
  CART_CLEARED: 'cart.cleared',

  // Order events
  ORDER_CREATED: 'order.created',
  ORDER_PAID: 'order.paid',
  ORDER_SHIPPED: 'order.shipped',
  ORDER_DELIVERED: 'order.delivered',
  ORDER_CANCELLED: 'order.cancelled',

  // Payment events
  PAYMENT_INITIATED: 'payment.initiated',
  PAYMENT_COMPLETED: 'payment.completed',
  PAYMENT_FAILED: 'payment.failed',
  PAYMENT_REFUNDED: 'payment.refunded',

  // Coupon events
  COUPON_APPLIED: 'coupon.applied',
  COUPON_REMOVED: 'coupon.removed',

  // Search events
  SEARCH_PERFORMED: 'search.performed',
};

/**
 * Analytics pipeline — Tracks events
 * In production, pipe to Mixpanel/Amplitude/Segment
 */
const analyticsService = {
  /**
   * Track an event
   */
  track: (event, properties = {}, userId = null) => {
    const eventPayload = {
      event,
      properties: {
        ...properties,
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV,
      },
      userId: userId?.toString() || 'anonymous',
    };

    // Log event for now; in production, send to analytics platform
    logger.info(`[ANALYTICS] ${event}`, {
      userId: eventPayload.userId,
      properties: eventPayload.properties,
    });

    // In production:
    // await analyticsClient.track(eventPayload);
    // await eventQueue.push(eventPayload);

    return eventPayload;
  },

  /**
   * Track page/screen view
   */
  trackPageView: (page, properties = {}, userId = null) => {
    return analyticsService.track('page.viewed', { page, ...properties }, userId);
  },

  /**
   * Track revenue event
   */
  trackRevenue: (orderId, amount, currency = 'INR', userId = null) => {
    return analyticsService.track(EVENTS.ORDER_PAID, {
      orderId,
      amount,
      currency,
    }, userId);
  },

  /**
   * Identify user (set user properties)
   */
  identify: (userId, traits = {}) => {
    logger.info(`[ANALYTICS] Identify user ${userId}`, { traits });
    // In production: analyticsClient.identify({ userId, traits });
  },
};

module.exports = { analyticsService, EVENTS };
