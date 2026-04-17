const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const path = require('path');

const config = require('./config/env');
const connectDB = require('./config/db');
const logger = require('./config/logger');
const { initErrorTracking, reportError } = require('./config/sentry');
const { errorHandler } = require('./middleware/error');
const { sanitizeBody } = require('./middleware/validation');
const { apiLimiter, authLimiter, searchLimiter } = require('./middleware/rateLimiter');
const { corsConfig, requestId, sanitizeMongoQuery, requestLogger } = require('./middleware/security');
const { trackApiRequest } = require('./middleware/analytics');

// Routes
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const categoryRoutes = require('./routes/categories');
const searchRoutes = require('./routes/search');
const cartRoutes = require('./routes/cart');
const orderRoutes = require('./routes/orders');
const paymentRoutes = require('./routes/payments');
const wishlistRoutes = require('./routes/wishlist');
const reviewRoutes = require('./routes/reviews');
const couponRoutes = require('./routes/coupons');
const adminRoutes = require('./routes/admin');
const monitoringRoutes = require('./routes/monitoring');
const docsRoutes = require('./routes/docs');

const app = express();

initErrorTracking();
app.use(requestId);
app.use(helmet());
app.use(corsConfig(config.clientUrl));

app.use('/api/payments/webhook', express.raw({ type: 'application/json' }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(sanitizeBody);
app.use(sanitizeMongoQuery);
app.use(compression());
app.use(requestLogger);
if (config.nodeEnv === 'development') app.use(morgan('dev'));
app.use(trackApiRequest);

app.use('/api/', apiLimiter);
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/search', searchLimiter);
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), { maxAge: '1y', immutable: true }));

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', environment: config.nodeEnv, timestamp: new Date().toISOString(), version: '1.0.0' });
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/monitoring', monitoringRoutes);
app.use('/api/docs', docsRoutes);

app.use('*', (req, res) => { res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` }); });
app.use(errorHandler);

process.on('unhandledRejection', (r) => { logger.error('Unhandled Rejection:', r); reportError(r instanceof Error ? r : new Error(String(r))); });
process.on('uncaughtException', (e) => { logger.error('Uncaught Exception:', e); reportError(e); process.exit(1); });
process.on('SIGTERM', () => { logger.info('SIGTERM received'); process.exit(0); });
process.on('SIGINT', () => { logger.info('SIGINT received'); process.exit(0); });

const startServer = async () => {
  await connectDB();
  app.listen(config.port, () => {
    logger.info(`🚀 PlayNxt API | ${config.nodeEnv} | Port ${config.port}`);
    logger.info(`📋 Health: /api/health | Docs: /api/docs`);
  });
};

startServer().catch((e) => { logger.error('Start failed:', e); process.exit(1); });
module.exports = app;
