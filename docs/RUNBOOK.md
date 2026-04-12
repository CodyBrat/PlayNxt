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
