# E-commerce Backend API

## Setup

1. Install dependencies:

```bash
npm install
```

2. Make sure MongoDB is running locally or update `.env` with your MongoDB URI.

3. Seed the database:

```bash
npm run seed
```

4. Start the server:

```bash
npm start
# or for development with auto-reload:
npm run dev
```

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login with email/password
- `POST /api/auth/google-login` - Google login (MOCKED)
- `GET /api/auth/me` - Get current user (requires auth)

### Products

- `GET /api/products` - Get all products (with filtering, pagination)
- `GET /api/products/featured` - Get featured products
- `GET /api/products/:id` - Get single product

### Categories

- `GET /api/categories` - Get all categories
- `GET /api/categories/:slug` - Get category by slug

### Cart (requires auth)

- `GET /api/cart` - Get user's cart
- `POST /api/cart/add` - Add item to cart
- `PUT /api/cart/update` - Update item quantity
- `DELETE /api/cart/remove/:productId` - Remove item
- `DELETE /api/cart/clear` - Clear cart

### Checkout (requires auth)

- `GET /api/checkout/summary` - Get checkout summary
- `POST /api/checkout` - Process checkout (MOCKED payment)

### Orders (requires auth)

- `GET /api/orders/:user_id` - Get user's orders
- `GET /api/orders/detail/:orderId` - Get order details

### Wishlist (requires auth)

- `GET /api/wishlist` - Get user's wishlist
- `POST /api/wishlist/add` - Add product to wishlist
- `DELETE /api/wishlist/remove/:productId` - Remove from wishlist
- `POST /api/wishlist/toggle` - Toggle product in wishlist

## Test User

- Email: test@example.com
- Password: password123

## Notes

- **MOCKED**: Stripe payment flow is dummy/simulated (payment_status=paid_dummy)
- **MOCKED**: Google login is simplified non-OAuth flow
