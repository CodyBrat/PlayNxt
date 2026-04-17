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
