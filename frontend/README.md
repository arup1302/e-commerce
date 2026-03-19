# E-commerce React Native App

## Overview

A complete e-commerce mobile application built with React Native CLI and Node.js/Express backend with MongoDB.

## Features

### Frontend (React Native)

- **Authentication**: Email/password login and registration, Google login (mocked)
- **Product Catalog**: Browse all products, filter by category, search
- **Product Details**: Full product info, quantity selector, add to cart
- **Shopping Cart**: Add/remove items, update quantities, checkout
- **Wishlist**: Save favorite products
- **Profile**: View order history, account settings
- **Modern UI**: Clean light design with bottom tabs, badges, modals

### Backend (Node.js/Express)

- **Auth APIs**: Register, login, Google login (mocked)
- **Product APIs**: List, search, filter, featured products
- **Category APIs**: List all categories
- **Cart APIs**: CRUD operations for cart items
- **Checkout API**: Process orders (Stripe mocked)
- **Order APIs**: View order history
- **Wishlist APIs**: Add/remove/toggle wishlist items

## Project Structure

```
e-commerce/
├── backend/
│   ├── models/           # MongoDB models
│   ├── routes/           # API routes
│   ├── middleware/       # Auth middleware
│   ├── server.js         # Main server
│   ├── seed.js           # Database seeder
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── navigation/   # React Navigation setup
    │   └── screens/      # All screen components
    ├── components/       # Reusable components
    ├── context/          # React Context providers
    ├── services/         # API service
    ├── config/           # Theme and API config
    ├── android/          # Android native project
    ├── ios/              # iOS native project
    └── package.json
```

## Setup

### Prerequisites

- Node.js 18+
- MongoDB running locally or MongoDB Atlas
- Android Studio (for Android development)
- Xcode (for iOS development, Mac only)
- JDK 17

### Backend Setup

```bash
cd backend
npm install

# Configure environment (optional)
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret

# Seed the database
npm run seed

# Start the server
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install

# Update API URL if needed
# Edit config/api.ts with your backend URL

# Start Metro bundler
npm start

# Run on Android (in new terminal)
npm run android

# Run on iOS (Mac only, in new terminal)
npm run ios
```

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/google-login` - Google login (mocked)
- `GET /api/auth/me` - Get current user

### Products

- `GET /api/products` - List products (with filters)
- `GET /api/products/featured` - Featured products
- `GET /api/products/:id` - Single product

### Categories

- `GET /api/categories` - All categories

### Cart (auth required)

- `GET /api/cart` - Get cart
- `POST /api/cart/add` - Add item
- `PUT /api/cart/update` - Update quantity
- `DELETE /api/cart/remove/:id` - Remove item
- `DELETE /api/cart/clear` - Clear cart

### Checkout (auth required)

- `GET /api/checkout/summary` - Get summary
- `POST /api/checkout` - Process checkout

### Orders (auth required)

- `GET /api/orders/:user_id` - User's orders

### Wishlist (auth required)

- `GET /api/wishlist` - Get wishlist
- `POST /api/wishlist/toggle` - Toggle item

## Test Account

- Email: test@example.com
- Password: password123

## Notes

### Mocked Features

- **Stripe Payment**: Payment flow is simulated (payment_status=paid_dummy)
- **Google Login**: Simplified non-OAuth flow for demo purposes

### Next Steps (Production)

1. Replace simplified Google login with production OAuth
2. Replace dummy Stripe with real Stripe test-mode payment intent flow
3. Add unit and integration tests
4. Implement push notifications
5. Add order tracking
6. Implement real-time inventory updates

## testID Coverage

All major components have testID attributes for automation:

- `auth-*` - Authentication screen elements
- `product-*` - Product cards and detail elements
- `cart-*` - Cart screen elements
- `checkout-*` - Checkout modal elements
- `wishlist-*` - Wishlist elements
- `tab-*` - Bottom tab navigation
- `category-*` - Category elements
- `profile-*` - Profile screen elements
- `order-*` - Order history elements
