# PlayNxt — E-Commerce Mobile App

A full-stack e-commerce mobile application built with React Native and Node.js.

## Tech Stack

- **Backend:** Node.js, Express.js, MongoDB, Mongoose
- **Mobile:** React Native (Expo), React Navigation
- **Auth:** JWT with refresh tokens
- **Payments:** Razorpay
- **DevOps:** Docker, GitHub Actions CI/CD

## Getting Started

### Backend
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

### Mobile
```bash
cd mobile
npm install
npx expo start
```

## Project Structure

```
PlayNxt/
├── backend/          # Express.js REST API
├── mobile/           # React Native (Expo) app
├── .github/          # CI/CD workflows
└── docker-compose.yml
```

## License
MIT
