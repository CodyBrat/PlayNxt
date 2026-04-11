const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const os = require('os');
const { authenticate, authorize } = require('../middleware/auth');
const { cache } = require('../config/redis');

router.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString(), uptime: process.uptime(), version: '1.0.0', environment: process.env.NODE_ENV });
});

router.get('/health/deep', authenticate, authorize('admin'), async (req, res) => {
  const checks = {};
  let overallStatus = 'healthy';

  try {
    const dbState = mongoose.connection.readyState;
    checks.mongodb = { status: dbState === 1 ? 'healthy' : 'unhealthy' };
    if (dbState === 1) { const s = Date.now(); await mongoose.connection.db.admin().ping(); checks.mongodb.latency = `${Date.now()-s}ms`; }
    if (dbState !== 1) overallStatus = 'degraded';
  } catch (e) { checks.mongodb = { status: 'unhealthy', error: e.message }; overallStatus = 'unhealthy'; }

  checks.redis = { status: cache.isConnected() ? 'healthy' : 'unavailable' };

  checks.system = {
    platform: os.platform(), nodeVersion: process.version,
    memory: { total: `${(os.totalmem()/1024/1024/1024).toFixed(2)} GB`, free: `${(os.freemem()/1024/1024/1024).toFixed(2)} GB` },
    cpu: { cores: os.cpus().length, load: os.loadavg() },
    process: { pid: process.pid, uptime: `${(process.uptime()/3600).toFixed(2)} hours`,
      memory: { rss: `${(process.memoryUsage().rss/1024/1024).toFixed(2)} MB`, heapUsed: `${(process.memoryUsage().heapUsed/1024/1024).toFixed(2)} MB` } },
  };

  res.status(overallStatus === 'healthy' ? 200 : 503).json({ status: overallStatus, timestamp: new Date().toISOString(), checks });
});

router.get('/metrics', authenticate, authorize('admin'), (req, res) => {
  const mem = process.memoryUsage();
  const metrics = [
    `# HELP playnxt_uptime_seconds Server uptime`, `# TYPE playnxt_uptime_seconds gauge`, `playnxt_uptime_seconds ${process.uptime().toFixed(0)}`, '',
    `# HELP playnxt_memory_rss_bytes RSS`, `# TYPE playnxt_memory_rss_bytes gauge`, `playnxt_memory_rss_bytes ${mem.rss}`, '',
    `# HELP playnxt_memory_heap_bytes Heap`, `# TYPE playnxt_memory_heap_bytes gauge`, `playnxt_memory_heap_bytes ${mem.heapUsed}`, '',
    `# HELP playnxt_db_connected DB status`, `# TYPE playnxt_db_connected gauge`, `playnxt_db_connected ${mongoose.connection.readyState === 1 ? 1 : 0}`, '',
    `# HELP playnxt_redis_connected Redis status`, `# TYPE playnxt_redis_connected gauge`, `playnxt_redis_connected ${cache.isConnected() ? 1 : 0}`,
  ].join('\n');
  res.set('Content-Type', 'text/plain; version=0.0.4').send(metrics);
});

module.exports = router;
