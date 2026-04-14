const helmet = require('helmet');
const cors = require('cors');
const logger = require('../config/logger');

const corsConfig = (clientUrl) => cors({
  origin: (origin, callback) => {
    const allowed = [clientUrl, 'http://localhost:3000', 'http://localhost:8081', 'https://playnxt.com'].filter(Boolean);
    if (!origin || allowed.includes(origin)) callback(null, true);
    else { logger.warn(`CORS blocked: ${origin}`); callback(new Error('Not allowed by CORS')); }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
  maxAge: 86400,
});

const requestId = (req, res, next) => {
  const id = req.headers['x-request-id'] || `req_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
  req.requestId = id;
  res.setHeader('X-Request-ID', id);
  next();
};

const sanitizeMongoQuery = (req, res, next) => {
  const sanitize = (obj) => {
    if (typeof obj !== 'object' || obj === null) return obj;
    for (const key in obj) {
      if (key.startsWith('$')) { delete obj[key]; logger.warn(`[Security] NoSQL injection blocked: ${key}`, { ip: req.ip }); }
      else if (typeof obj[key] === 'object') sanitize(obj[key]);
    }
    return obj;
  };
  if (req.query) sanitize(req.query);
  if (req.params) sanitize(req.params);
  if (req.body) sanitize(req.body);
  next();
};

const requestLogger = (req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const dur = Date.now() - start;
    const lvl = res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info';
    logger[lvl](`${req.method} ${req.originalUrl} ${res.statusCode} ${dur}ms`, {
      requestId: req.requestId, ip: req.ip, userId: req.userId || 'anon',
    });
  });
  next();
};

module.exports = { corsConfig, requestId, sanitizeMongoQuery, requestLogger };
