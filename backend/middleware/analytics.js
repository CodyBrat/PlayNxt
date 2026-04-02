const { analyticsService, EVENTS } = require('../services/analyticsService');

/**
 * Middleware to track API request analytics
 */
const trackApiRequest = (req, res, next) => {
  const startTime = Date.now();

  // Override res.json to capture response
  const originalJson = res.json.bind(res);
  res.json = (body) => {
    const duration = Date.now() - startTime;

    // Track specific events based on route + method
    const route = req.route?.path || req.path;
    const method = req.method;

    if (method === 'POST' && route.includes('/cart/items') && res.statusCode < 300) {
      analyticsService.track(EVENTS.CART_ITEM_ADDED, {
        productId: req.body?.productId,
        quantity: req.body?.quantity,
      }, req.userId);
    }

    if (method === 'POST' && route.includes('/orders') && res.statusCode === 201) {
      analyticsService.track(EVENTS.ORDER_CREATED, {
        orderId: body?.data?.order?._id,
        total: body?.data?.order?.pricing?.total,
        itemCount: body?.data?.order?.items?.length,
      }, req.userId);
    }

    if (method === 'GET' && route.includes('/search') && res.statusCode === 200) {
      analyticsService.track(EVENTS.SEARCH_PERFORMED, {
        query: req.query?.q,
        resultCount: body?.data?.pagination?.totalResults,
        duration,
      }, req.userId);
    }

    return originalJson(body);
  };

  next();
};

module.exports = { trackApiRequest };
