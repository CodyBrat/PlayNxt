# PlayNxt — E-Commerce Mobile App

A full-stack e-commerce mobile application built with React Native (Expo) and Node.js/Express.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![Node](https://img.shields.io/badge/node-%3E%3D18-green)
![License](https://img.shields.io/badge/license-MIT-green)

## 🏗️ Architecture

**Modular Monolith** — Backend organized as separate modules (auth, catalog, cart, orders, payments) within a single deployable unit. This ships faster and is simpler to debug, with the option to split into microservices later.

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Mobile** | React Native (Expo), React Navigation |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB, Mongoose ODM |
| **Auth** | JWT (access + refresh tokens), bcryptjs |
| **Payments** | Razorpay |
| **File Storage** | Multer (local), extensible to S3/CloudFront |
| **DevOps** | Docker, Docker Compose, GitHub Actions CI |
| **State** | React Context API |

## 📁 Project Structure

```
PlayNxt/
├── backend/
│   ├── config/          # Environment & database config
│   ├── controllers/     # Route handlers (auth, product, cart, order, etc.)
│   ├── middleware/       # Auth, error handling, validation, rate limiting
│   ├── models/          # Mongoose schemas (User, Product, Order, Cart, etc.)
│   ├── routes/          # Express route definitions
│   ├── services/        # Business logic (payment, notifications)
│   ├── utils/           # JWT, upload, helpers, validators
│   ├── server.js        # App entry point
│   └── Dockerfile
├── mobile/
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   │   ├── common/  # Button, Input, Card, Header, Loading, Error
│   │   │   ├── product/ # ProductCard, ProductGrid
│   │   │   ├── cart/    # CartItem
│   │   │   ├── order/   # OrderCard
│   │   │   └── review/  # ReviewCard, ReviewForm
│   │   ├── screens/     # App screens
│   │   │   ├── auth/    # Login, Register
│   │   │   ├── home/    # Home
│   │   │   ├── product/ # ProductList, ProductDetail
│   │   │   ├── cart/    # Cart
│   │   │   ├── checkout/# Address, OrderSummary, Payment
│   │   │   ├── orders/  # OrderHistory, OrderDetail
│   │   │   ├── search/  # Search
│   │   │   ├── wishlist/# Wishlist
│   │   │   └── profile/ # Profile
│   │   ├── context/     # AuthContext, CartContext, WishlistContext
│   │   ├── services/    # API service layer
│   │   ├── navigation/  # React Navigation setup
│   │   ├── theme/       # Design system (colors, typography, spacing)
│   │   └── utils/       # Formatters, validators, storage
│   └── App.js
├── .github/workflows/   # CI/CD pipelines
├── docker-compose.yml   # Container orchestration
└── README.md
```

## 🔌 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/refresh-token` | Refresh JWT |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/auth/me` | Get profile |
| PUT | `/api/auth/me` | Update profile |

### Products & Categories
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | List products (filter, sort, paginate) |
| GET | `/api/products/featured` | Featured products |
| GET | `/api/products/:id` | Product detail |
| GET | `/api/categories` | List categories |
| GET | `/api/search?q=term` | Full-text search |
| GET | `/api/search/suggestions` | Autocomplete |

### Cart & Checkout
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/cart` | Get cart |
| POST | `/api/cart/items` | Add item |
| PUT | `/api/cart/items/:id` | Update quantity |
| DELETE | `/api/cart/items/:id` | Remove item |
| DELETE | `/api/cart` | Clear cart |

### Orders & Payments
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/orders` | Create order |
| GET | `/api/orders` | User's orders |
| GET | `/api/orders/:id` | Order detail |
| POST | `/api/orders/:id/cancel` | Cancel order |
| POST | `/api/payments/create-order` | Create Razorpay order |
| POST | `/api/payments/verify` | Verify payment |

### Wishlist, Reviews, Coupons
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST/DELETE | `/api/wishlist` | Manage wishlist |
| GET/POST | `/api/reviews/product/:id` | Product reviews |
| POST | `/api/coupons/apply` | Apply coupon |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/dashboard` | Dashboard stats |
| GET | `/api/admin/orders` | All orders |
| GET | `/api/admin/users` | All users |

## 🛠️ Getting Started

### Prerequisites
- Node.js >= 18
- MongoDB (local or Atlas)
- Expo CLI (`npm i -g expo-cli`)

### Backend Setup
```bash
cd backend
npm install
cp .env.example .env  # Configure your environment variables
npm run dev
```

### Mobile Setup
```bash
cd mobile
npm install
npx expo start
```

### Docker (Full Stack)
```bash
docker-compose up -d
```

## 🔐 Security Features
- JWT with refresh token rotation
- Password hashing (bcrypt, 12 salt rounds)
- Rate limiting on auth and search endpoints
- Helmet security headers
- CORS configuration
- Input validation (express-validator)
- Razorpay webhook signature verification

## 📊 Implementation Progress (75%)

- [x] **Phase 1**: Foundation & Core Architecture (Weeks 1-4)
- [x] **Phase 2**: Core Commerce Features (Weeks 5-8)
- [~] **Phase 3**: Production Hardening & Launch (Weeks 9-12) — In Progress

## 📄 License
MIT
