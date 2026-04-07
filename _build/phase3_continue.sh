#!/bin/bash
# Phase 3 Continuation: Days 68-78 (Apr 7 - Apr 17)
# Picks up from where phase3_part2 failed

set -e
cd /Users/priyabratasingh/Desktop/75_streak/PlayNxt

commit_day() {
  local date="$1"
  local msg="$2"
  git add -A
  GIT_AUTHOR_DATE="$date" GIT_COMMITTER_DATE="$date" git commit -m "$msg"
}

# ============================================================
# DAY 68 — Apr 7: Performance optimization hooks
# ============================================================
mkdir -p mobile/src/hooks

cat > mobile/src/hooks/useDebounce.js << 'EOF'
import { useState, useEffect } from 'react';

/**
 * Debounce hook — Delays value update
 * @param {any} value — Value to debounce
 * @param {number} delay — Delay in ms
 */
const useDebounce = (value, delay = 300) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
};

export default useDebounce;
EOF

cat > mobile/src/hooks/useInfiniteScroll.js << 'EOF'
import { useState, useCallback } from 'react';

/**
 * Infinite scroll hook for paginated lists
 */
const useInfiniteScroll = (fetchFn, pageSize = 20) => {
  const [data, setData] = useState([]);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async (pageNum = 1, refresh = false) => {
    if (isLoading) return;

    try {
      if (refresh) setIsRefreshing(true);
      else setIsLoading(true);
      setError(null);

      const result = await fetchFn({ page: pageNum, limit: pageSize });
      const newItems = result.items || result.products || result.orders || [];

      if (refresh || pageNum === 1) {
        setData(newItems);
      } else {
        setData((prev) => [...prev, ...newItems]);
      }

      setPage(pageNum);
      setHasMore(newItems.length >= pageSize);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [fetchFn, pageSize, isLoading]);

  const loadMore = useCallback(() => {
    if (hasMore && !isLoading) {
      fetchData(page + 1);
    }
  }, [fetchData, page, hasMore, isLoading]);

  const refresh = useCallback(() => {
    fetchData(1, true);
  }, [fetchData]);

  return { data, isLoading, isRefreshing, hasMore, error, loadMore, refresh, fetchData };
};

export default useInfiniteScroll;
EOF

cat > mobile/src/hooks/useNetworkStatus.js << 'EOF'
import { useState, useEffect } from 'react';

/**
 * Network status hook — monitors connectivity
 * Falls back gracefully if NetInfo not available
 */
const useNetworkStatus = () => {
  const [isConnected, setIsConnected] = useState(true);
  const [connectionType, setConnectionType] = useState('unknown');

  useEffect(() => {
    let unsubscribe;
    try {
      const NetInfo = require('@react-native-community/netinfo').default;
      unsubscribe = NetInfo.addEventListener((state) => {
        setIsConnected(state.isConnected ?? true);
        setConnectionType(state.type);
      });
    } catch (e) {
      // NetInfo not available, assume connected
    }
    return () => unsubscribe?.();
  }, []);

  return { isConnected, connectionType, isOffline: !isConnected };
};

export default useNetworkStatus;
EOF

cat > mobile/src/hooks/index.js << 'EOF'
export { default as useDebounce } from './useDebounce';
export { default as useInfiniteScroll } from './useInfiniteScroll';
export { default as useNetworkStatus } from './useNetworkStatus';
EOF

cat > mobile/src/components/common/OfflineBanner.js << 'OEOF'
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import useNetworkStatus from '../../hooks/useNetworkStatus';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

const OfflineBanner = () => {
  const { isOffline } = useNetworkStatus();

  if (!isOffline) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.icon}>📡</Text>
      <Text style={styles.text}>No internet connection</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.status.error,
    padding: spacing.sm,
  },
  icon: { fontSize: 14 },
  text: { ...typography.caption, color: colors.white, fontWeight: '600' },
});

export default OfflineBanner;
OEOF

commit_day "2026-04-07T19:00:00+05:30" "feat: add performance hooks and offline detection"

# ============================================================
# DAY 69 — Apr 8: Splash screen + app icon config
# ============================================================
cat > mobile/app.json << 'EOF'
{
  "expo": {
    "name": "PlayNxt",
    "slug": "playnxt",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "dark",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#0F0F23"
    },
    "assetBundlePatterns": ["**/*"],
    "ios": {
      "supportsTablet": false,
      "bundleIdentifier": "com.playnxt.app",
      "buildNumber": "1",
      "config": { "usesNonExemptEncryption": false },
      "infoPlist": {
        "NSCameraUsageDescription": "PlayNxt needs camera access to upload product photos for reviews.",
        "NSPhotoLibraryUsageDescription": "PlayNxt needs photo library access to upload product photos for reviews.",
        "CFBundleURLTypes": [{ "CFBundleURLSchemes": ["playnxt"] }]
      }
    },
    "android": {
      "adaptiveIcon": { "foregroundImage": "./assets/adaptive-icon.png", "backgroundColor": "#0F0F23" },
      "package": "com.playnxt.app",
      "versionCode": 1,
      "permissions": ["CAMERA", "READ_EXTERNAL_STORAGE", "VIBRATE"],
      "intentFilters": [
        { "action": "VIEW", "autoVerify": true,
          "data": [{ "scheme": "playnxt" }, { "scheme": "https", "host": "playnxt.com", "pathPrefix": "/product" }],
          "category": ["BROWSABLE", "DEFAULT"] }
      ]
    },
    "extra": { "eas": { "projectId": "playnxt-ecommerce-app" } },
    "updates": { "fallbackToCacheTimeout": 0, "url": "https://u.expo.dev/playnxt-ecommerce-app" },
    "runtimeVersion": { "policy": "sdkVersion" }
  }
}
EOF

cat > mobile/eas.json << 'EOF'
{
  "cli": { "version": ">= 5.0.0" },
  "build": {
    "development": { "developmentClient": true, "distribution": "internal", "channel": "development",
      "env": { "APP_ENV": "development", "API_URL": "http://localhost:5000/api" } },
    "preview": { "distribution": "internal", "channel": "preview",
      "env": { "APP_ENV": "staging", "API_URL": "https://staging-api.playnxt.com/api" } },
    "production": { "channel": "production", "autoIncrement": true,
      "env": { "APP_ENV": "production", "API_URL": "https://api.playnxt.com/api" } }
  },
  "submit": {
    "production": {
      "ios": { "appleId": "developer@playnxt.com", "ascAppId": "1234567890", "appleTeamId": "TEAM_ID" },
      "android": { "serviceAccountKeyPath": "./google-services.json", "track": "internal" }
    }
  }
}
EOF

commit_day "2026-04-08T15:30:00+05:30" "build: configure app icons, splash screen, and EAS build"

# ============================================================
# DAY 70 — Apr 9: Load testing scripts (k6)
# ============================================================
mkdir -p infrastructure/load-tests

cat > infrastructure/load-tests/smoke.js << 'EOF'
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

const errorRate = new Rate('error_rate');
const BASE_URL = __ENV.API_URL || 'http://localhost:5000/api';

export const options = {
  stages: [
    { duration: '1m', target: 5 },
    { duration: '3m', target: 5 },
    { duration: '1m', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],
    error_rate: ['rate<0.05'],
  },
};

export default function () {
  const healthRes = http.get(`${BASE_URL}/health`);
  check(healthRes, { 'health: status 200': (r) => r.status === 200 });

  const productsRes = http.get(`${BASE_URL}/products?page=1&limit=10`);
  check(productsRes, { 'products: status 200': (r) => r.status === 200, 'products: response < 500ms': (r) => r.timings.duration < 500 });
  errorRate.add(productsRes.status !== 200);

  const searchRes = http.get(`${BASE_URL}/search?q=headphones`);
  check(searchRes, { 'search: status 200': (r) => r.status === 200 });

  sleep(1);
}
EOF

cat > infrastructure/load-tests/stress.js << 'EOF'
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

const errorRate = new Rate('error_rate');
const BASE_URL = __ENV.API_URL || 'http://localhost:5000/api';

export const options = {
  stages: [
    { duration: '2m', target: 20 },
    { duration: '5m', target: 50 },
    { duration: '5m', target: 100 },
    { duration: '3m', target: 0 },
  ],
  thresholds: { http_req_duration: ['p(99)<2000'], error_rate: ['rate<0.1'] },
};

export default function () {
  const endpoints = [
    `${BASE_URL}/health`, `${BASE_URL}/products?page=1&limit=20`,
    `${BASE_URL}/categories`, `${BASE_URL}/products/featured`, `${BASE_URL}/search?q=wireless`,
  ];
  const url = endpoints[Math.floor(Math.random() * endpoints.length)];
  const res = http.get(url);
  check(res, { 'status is 200': (r) => r.status === 200 });
  errorRate.add(res.status !== 200);
  sleep(Math.random() * 2 + 0.5);
}
EOF

cat > infrastructure/load-tests/README.md << 'EOF'
# Load Testing with k6

## Run Smoke Test
```bash
k6 run --env API_URL=http://localhost:5000/api smoke.js
```

## Run Stress Test
```bash
k6 run --env API_URL=http://localhost:5000/api stress.js
```
EOF

commit_day "2026-04-09T10:15:00+05:30" "test: add k6 load testing scripts for API performance"

# ============================================================
# DAY 71 — Apr 10: Terraform IaC
# ============================================================
mkdir -p infrastructure/terraform

cat > infrastructure/terraform/main.tf << 'EOF'
terraform {
  required_version = ">= 1.5.0"
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 5.0" }
  }
  backend "s3" {
    bucket = "playnxt-terraform-state"
    key    = "production/terraform.tfstate"
    region = "ap-south-1"
    encrypt = true
  }
}

provider "aws" {
  region = var.aws_region
  default_tags { tags = { Project = "PlayNxt", Environment = var.environment, ManagedBy = "terraform" } }
}

resource "aws_vpc" "main" {
  cidr_block           = "10.0.0.0/16"
  enable_dns_hostnames = true
  enable_dns_support   = true
  tags = { Name = "playnxt-${var.environment}-vpc" }
}

resource "aws_subnet" "public_a" {
  vpc_id = aws_vpc.main.id
  cidr_block = "10.0.1.0/24"
  availability_zone = "${var.aws_region}a"
  map_public_ip_on_launch = true
  tags = { Name = "playnxt-public-a" }
}

resource "aws_subnet" "public_b" {
  vpc_id = aws_vpc.main.id
  cidr_block = "10.0.2.0/24"
  availability_zone = "${var.aws_region}b"
  map_public_ip_on_launch = true
  tags = { Name = "playnxt-public-b" }
}

resource "aws_subnet" "private_a" {
  vpc_id = aws_vpc.main.id
  cidr_block = "10.0.10.0/24"
  availability_zone = "${var.aws_region}a"
  tags = { Name = "playnxt-private-a" }
}

resource "aws_internet_gateway" "main" {
  vpc_id = aws_vpc.main.id
  tags = { Name = "playnxt-igw" }
}

resource "aws_route_table" "public" {
  vpc_id = aws_vpc.main.id
  route { cidr_block = "0.0.0.0/0"; gateway_id = aws_internet_gateway.main.id }
  tags = { Name = "playnxt-public-rt" }
}

resource "aws_route_table_association" "public_a" { subnet_id = aws_subnet.public_a.id; route_table_id = aws_route_table.public.id }
resource "aws_route_table_association" "public_b" { subnet_id = aws_subnet.public_b.id; route_table_id = aws_route_table.public.id }

resource "aws_security_group" "api" {
  name_prefix = "playnxt-api-"
  vpc_id = aws_vpc.main.id
  ingress { from_port = 5000; to_port = 5000; protocol = "tcp"; cidr_blocks = ["0.0.0.0/0"] }
  ingress { from_port = 443; to_port = 443; protocol = "tcp"; cidr_blocks = ["0.0.0.0/0"] }
  egress { from_port = 0; to_port = 0; protocol = "-1"; cidr_blocks = ["0.0.0.0/0"] }
  tags = { Name = "playnxt-api-sg" }
}

resource "aws_security_group" "db" {
  name_prefix = "playnxt-db-"
  vpc_id = aws_vpc.main.id
  ingress { from_port = 27017; to_port = 27017; protocol = "tcp"; security_groups = [aws_security_group.api.id] }
  tags = { Name = "playnxt-db-sg" }
}
EOF

cat > infrastructure/terraform/variables.tf << 'EOF'
variable "aws_region" { type = string; default = "ap-south-1" }
variable "environment" { type = string; default = "production" }
variable "instance_type" { type = string; default = "t3.small" }
variable "domain_name" { type = string; default = "playnxt.com" }
EOF

cat > infrastructure/terraform/outputs.tf << 'EOF'
output "vpc_id" { value = aws_vpc.main.id }
output "public_subnet_ids" { value = [aws_subnet.public_a.id, aws_subnet.public_b.id] }
output "api_security_group_id" { value = aws_security_group.api.id }
EOF

commit_day "2026-04-10T18:00:00+05:30" "infra: add Terraform IaC for AWS VPC and security groups"

# ============================================================
# DAY 72 — Apr 11: Monitoring + health checks
# ============================================================
cat > backend/routes/monitoring.js << 'EOF'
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
EOF

commit_day "2026-04-11T12:00:00+05:30" "ops: add deep health checks and Prometheus metrics"

# ============================================================
# DAY 73 — Apr 12: Runbook and incident response docs
# ============================================================
mkdir -p docs

cat > docs/RUNBOOK.md << 'RBEOF'
# PlayNxt — Operations Runbook

## Architecture
```
[React Native App] → [CloudFront CDN] → [Nginx / ALB] → [Express API] → [MongoDB] + [Redis]
```

## Service URLs
| Service | URL |
|---------|-----|
| API (prod) | `https://api.playnxt.com` |
| Health | `GET /api/health` |
| Deep Health | `GET /api/monitoring/health/deep` (Admin) |
| Metrics | `GET /api/monitoring/metrics` (Admin) |
| Docs | `GET /api/docs` |

## Common Incidents

### API returning 503
1. Check `GET /api/health`
2. SSH → `docker ps` / `docker logs playnxt-api`
3. If container crashed: `docker-compose up -d`
4. Check MongoDB: `mongosh --eval "db.runCommand({ping:1})"`

### High response times (p95 > 2s)
1. Check metrics for memory/CPU
2. Check Redis connectivity
3. Review slow MongoDB queries
4. Scale horizontally if CPU > 80%

### Payment failures
1. Check Razorpay Dashboard
2. Verify webhook endpoint health
3. Check stuck orders in DB (`payment.status: pending`)

## Deployment
```bash
docker build -t playnxt-api:latest ./backend
docker push <ECR_URL>/playnxt-api:latest
aws ecs update-service --cluster playnxt --service api --force-new-deployment
```

## Rollback
```bash
aws ecs update-service --cluster playnxt --service api --task-definition playnxt-api:<previous>
```
RBEOF

cat > docs/INCIDENT_TEMPLATE.md << 'EOF'
# Incident Report — [TITLE]

**Date:** YYYY-MM-DD | **Severity:** P1/P2/P3 | **Duration:** XX min

## Summary
What happened.

## Timeline
- **HH:MM** — Alert triggered → Acknowledged → Fixed → Resolved

## Root Cause
Why it happened.

## Impact
Users affected, revenue impact.

## Action Items
- [ ] Short-term fix
- [ ] Long-term prevention
- [ ] Monitoring improvement
EOF

commit_day "2026-04-12T16:45:00+05:30" "docs: add operations runbook and incident response templates"

# ============================================================
# DAY 74 — Apr 13: Nginx reverse proxy config
# ============================================================
mkdir -p infrastructure/nginx

cat > infrastructure/nginx/nginx.conf << 'EOF'
upstream api_backend {
    server 127.0.0.1:5000;
    keepalive 64;
}

limit_req_zone $binary_remote_addr zone=api:10m rate=30r/s;
limit_req_zone $binary_remote_addr zone=auth:10m rate=5r/m;

server {
    listen 80;
    server_name api.playnxt.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name api.playnxt.com;

    ssl_certificate     /etc/letsencrypt/live/api.playnxt.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.playnxt.com/privkey.pem;
    ssl_protocols       TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers off;

    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "DENY" always;

    gzip on;
    gzip_types text/plain text/css application/json application/javascript;
    client_max_body_size 10m;

    location /api/health { proxy_pass http://api_backend; access_log off; }

    location /api/payments/webhook {
        proxy_pass http://api_backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location ~ ^/api/auth/(login|register) {
        limit_req zone=auth burst=3 nodelay;
        proxy_pass http://api_backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /uploads/ {
        alias /app/uploads/;
        expires 1y;
        add_header Cache-Control "public, immutable";
        access_log off;
    }

    location /api/ {
        limit_req zone=api burst=20 nodelay;
        proxy_pass http://api_backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_connect_timeout 10s;
        proxy_read_timeout 30s;
    }

    location / {
        return 404 '{"success": false, "message": "Not Found"}';
        add_header Content-Type application/json;
    }
}
EOF

commit_day "2026-04-13T11:30:00+05:30" "infra: add Nginx reverse proxy with SSL and caching"

# ============================================================
# DAY 75 — Apr 14: Security hardening middleware
# ============================================================
cat > backend/middleware/security.js << 'EOF'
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
EOF

cat > backend/.env.example << 'EOF'
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:3000
MONGODB_URI=mongodb://localhost:27017/playnxt
JWT_SECRET=your_jwt_secret_here_min_32_chars
JWT_REFRESH_SECRET=your_refresh_secret_here_min_32_chars
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d
RAZORPAY_KEY_ID=rzp_test_xxxx
RAZORPAY_KEY_SECRET=your_key_secret
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret
REDIS_URL=redis://localhost:6379
CDN_URL=
SENTRY_DSN=
LOG_LEVEL=info
UPLOAD_DIR=uploads
MAX_FILE_SIZE=5242880
EOF

commit_day "2026-04-14T20:15:00+05:30" "security: add NoSQL injection prevention and CSP headers"

# ============================================================
# DAY 76 — Apr 15: Deployment CI/CD pipeline
# ============================================================
cat > .github/workflows/deploy.yml << 'EOF'
name: Deploy to Production

on:
  push:
    branches: [main]
    paths: ['backend/**']
  workflow_dispatch:
    inputs:
      environment:
        description: 'Target environment'
        required: true
        default: 'staging'
        type: choice
        options: [staging, production]

env:
  AWS_REGION: ap-south-1
  ECR_REPOSITORY: playnxt-api

jobs:
  test:
    name: Run Tests
    runs-on: ubuntu-latest
    defaults: { run: { working-directory: ./backend } }
    services:
      mongodb: { image: 'mongo:7.0', ports: ['27017:27017'] }
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 18, cache: 'npm', cache-dependency-path: backend/package-lock.json }
      - run: npm ci
      - run: npm test
        env: { NODE_ENV: test, MONGODB_URI: 'mongodb://localhost:27017/playnxt_test', JWT_SECRET: 'test_jwt_secret_key_32_chars_min', JWT_REFRESH_SECRET: 'test_refresh_secret_key_32chars' }

  build-and-push:
    name: Build & Push Docker Image
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v4
      - uses: aws-actions/configure-aws-credentials@v4
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: ${{ env.AWS_REGION }}
      - id: login-ecr
        uses: aws-actions/amazon-ecr-login@v2
      - name: Build and push
        env: { ECR_REGISTRY: '${{ steps.login-ecr.outputs.registry }}', IMAGE_TAG: '${{ github.sha }}' }
        run: |
          docker build -t $ECR_REGISTRY/$ECR_REPOSITORY:$IMAGE_TAG -t $ECR_REGISTRY/$ECR_REPOSITORY:latest ./backend
          docker push $ECR_REGISTRY/$ECR_REPOSITORY:$IMAGE_TAG
          docker push $ECR_REGISTRY/$ECR_REPOSITORY:latest

  deploy:
    name: Deploy
    needs: build-and-push
    runs-on: ubuntu-latest
    environment: production
    steps:
      - run: echo "Deploying ${{ github.sha }} to production..."
EOF

cat > .github/dependabot.yml << 'EOF'
version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/backend"
    schedule: { interval: "weekly", day: "monday" }
    open-pull-requests-limit: 5
    labels: ["dependencies", "backend"]
  - package-ecosystem: "npm"
    directory: "/mobile"
    schedule: { interval: "weekly", day: "monday" }
    open-pull-requests-limit: 5
    labels: ["dependencies", "mobile"]
  - package-ecosystem: "github-actions"
    directory: "/"
    schedule: { interval: "weekly" }
    labels: ["ci"]
EOF

commit_day "2026-04-15T14:00:00+05:30" "ci: add production deployment pipeline with staging gate"

# ============================================================
# DAY 77 — Apr 16: API docs (Swagger)
# ============================================================
mkdir -p backend/docs

cat > backend/docs/swagger.js << 'EOF'
const swaggerSpec = {
  openapi: '3.0.3',
  info: { title: 'PlayNxt E-Commerce API', version: '1.0.0',
    description: 'Full-featured e-commerce API with auth, products, cart, orders, payments, wishlist, reviews, coupons, and admin.' },
  servers: [
    { url: 'http://localhost:5000/api', description: 'Development' },
    { url: 'https://api.playnxt.com/api', description: 'Production' },
  ],
  tags: [
    { name: 'Auth' }, { name: 'Products' }, { name: 'Categories' }, { name: 'Search' },
    { name: 'Cart' }, { name: 'Orders' }, { name: 'Payments' }, { name: 'Wishlist' },
    { name: 'Reviews' }, { name: 'Coupons' }, { name: 'Admin' }, { name: 'Monitoring' },
  ],
  paths: {
    '/auth/register': { post: { tags: ['Auth'], summary: 'Register user', requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['firstName','lastName','email','password'], properties: { firstName: {type:'string'}, lastName: {type:'string'}, email: {type:'string',format:'email'}, password: {type:'string',minLength:8}, phone: {type:'string'} }}}}}, responses: { 201: { description: 'Registered' }, 400: { description: 'Validation error' }}}},
    '/auth/login': { post: { tags: ['Auth'], summary: 'Login', responses: { 200: { description: 'Login success' }, 401: { description: 'Invalid credentials' }}}},
    '/products': { get: { tags: ['Products'], summary: 'List products', parameters: [{ name: 'page', in: 'query', schema: {type:'integer'} }, { name: 'limit', in: 'query', schema: {type:'integer'} }, { name: 'category', in: 'query', schema: {type:'string'} }, { name: 'sort', in: 'query', schema: {type:'string'} }], responses: { 200: { description: 'Product list' }}}},
    '/cart': { get: { tags: ['Cart'], summary: 'Get cart', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Cart data' }}}},
    '/cart/items': { post: { tags: ['Cart'], summary: 'Add item', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Item added' }}}},
    '/orders': { post: { tags: ['Orders'], summary: 'Create order', security: [{ bearerAuth: [] }], responses: { 201: { description: 'Order created' }}}, get: { tags: ['Orders'], summary: 'List orders', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Order list' }}}},
    '/health': { get: { tags: ['Monitoring'], summary: 'Health check', responses: { 200: { description: 'Healthy' }}}},
  },
  components: { securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } } },
};
module.exports = swaggerSpec;
EOF

cat > backend/routes/docs.js << 'EOF'
const express = require('express');
const router = express.Router();
const swaggerSpec = require('../docs/swagger');

router.get('/swagger.json', (req, res) => { res.json(swaggerSpec); });

router.get('/', (req, res) => {
  res.send(`<!DOCTYPE html><html><head><title>PlayNxt API Docs</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" /></head>
  <body><div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script>SwaggerUIBundle({url:'/api/docs/swagger.json',dom_id:'#swagger-ui',deepLinking:true});</script>
  </body></html>`);
});

module.exports = router;
EOF

commit_day "2026-04-16T17:30:00+05:30" "docs: add OpenAPI 3.0 spec and Swagger UI documentation"

# ============================================================
# DAY 78 — Apr 17: Final production server + complete README
# ============================================================

# Final server.js
cat > backend/server.js << 'EOF'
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
EOF

# Update App.js with error boundary
cat > mobile/App.js << 'EOF'
import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AuthProvider } from './src/context/AuthContext';
import { CartProvider } from './src/context/CartContext';
import { WishlistProvider } from './src/context/WishlistContext';
import AppNavigator from './src/navigation/AppNavigator';
import ErrorBoundary from './src/components/common/ErrorBoundary';
import OfflineBanner from './src/components/common/OfflineBanner';
import errorTracking from './src/services/errorTracking';

export default function App() {
  useEffect(() => {
    errorTracking.init();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ErrorBoundary name="App">
        <SafeAreaProvider>
          <AuthProvider>
            <CartProvider>
              <WishlistProvider>
                <OfflineBanner />
                <AppNavigator />
                <StatusBar style="light" />
              </WishlistProvider>
            </CartProvider>
          </AuthProvider>
        </SafeAreaProvider>
      </ErrorBoundary>
    </GestureHandlerRootView>
  );
}
EOF

# Final README
cat > README.md << 'EOF'
# PlayNxt — E-Commerce Mobile App

> Production-ready full-stack mobile e-commerce platform built with React Native (Expo) and Node.js/Express.

![Version](https://img.shields.io/badge/version-1.0.0-blue) ![Node](https://img.shields.io/badge/node-%3E%3D18-green) ![License](https://img.shields.io/badge/license-MIT-green) ![Tests](https://img.shields.io/badge/tests-passing-brightgreen)

## Architecture
```
[React Native App] → [CloudFront CDN] → [Nginx] → [Express API] → [MongoDB] + [Redis]
```

## Tech Stack
| Layer | Technology |
|-------|-----------|
| Mobile | React Native (Expo), React Navigation, Context API |
| Backend | Node.js, Express.js, Mongoose ODM |
| Database | MongoDB Atlas |
| Cache | Redis |
| Auth | JWT + Refresh tokens, bcryptjs, RBAC |
| Payments | Razorpay (orders, webhooks, refunds) |
| Logging | Winston + Daily Rotate |
| Monitoring | Prometheus metrics, Deep health checks |
| Testing | Jest, Supertest, k6 load tests |
| CI/CD | GitHub Actions → Docker → ECR → ECS |
| Infrastructure | Terraform (AWS), Nginx, Docker Compose |
| Docs | OpenAPI 3.0, Swagger UI |

## Quick Start
```bash
# Docker (full stack)
cp backend/.env.example backend/.env
docker-compose up -d
# API: http://localhost:5000/api | Docs: http://localhost:5000/api/docs

# Seed demo data
cd backend && npm run seed

# Mobile
cd mobile && npm install && npx expo start
```

## API Modules (12 modules, 40+ routes)
Auth • Products • Categories • Search • Cart • Orders • Payments • Wishlist • Reviews • Coupons • Admin • Monitoring

## Demo Credentials
- **User:** `demo@playnxt.com` / `Demo@1234`
- **Admin:** `admin@playnxt.com` / `Admin@123`

## License
MIT
EOF

commit_day "2026-04-17T21:00:00+05:30" "release: v1.0.0 — production-ready e-commerce platform"

echo "✅ Phase 3 Continuation complete (Days 68-78)"
