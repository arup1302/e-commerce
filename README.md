# E-commerce App

A full-stack e-commerce mobile application with React Native (Expo) frontend and Node.js/Express/MongoDB backend.

## Quick Start

### 1. Start Backend

```bash
cd backend
npm install
npm run seed    # Seeds database with sample data
npm run dev     # Starts server on port 3000
```

### 2. Start Frontend

```bash
cd frontend
npm install
npm start       # Opens Expo dev tools
```

### 3. Test Account

- Email: `test@example.com`
- Password: `password123`

## Features

- User authentication (email/password + Google mock)
- Product catalog with categories and search
- Shopping cart with quantity management
- Checkout with shipping address
- Order history
- Wishlist functionality
- Modern light UI with bottom tabs

## Tech Stack

**Frontend:**

- React Native (Expo SDK 50)
- Expo Router
- TypeScript

**Backend:**

- Node.js / Express
- MongoDB / Mongoose
- JWT Authentication

## Mocked Features

- Stripe payment (simulated - `payment_status=paid_dummy`)
- Google OAuth (simplified demo flow)

## Documentation

- [Backend README](backend/README.md)
- [Frontend README](frontend/README.md)
