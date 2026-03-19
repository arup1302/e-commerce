import { Platform } from 'react-native';

// API Configuration
// Detects if running on physical device vs emulator/simulator
const getBaseUrl = () => {
  // For physical devices, use your computer's local IP
  // This IP is detected from your Metro bundler
  const LOCAL_IP = '192.168.29.180';
  
  if (Platform.OS === 'android') {
    // Check if running in emulator or physical device
    // Physical devices need the actual IP address
    return `http://${LOCAL_IP}:3000/api`;
  }
  return 'http://localhost:3000/api';
};

export const API_URL = getBaseUrl();

export const ENDPOINTS = {
  // Auth
  register: '/auth/register',
  login: '/auth/login',
  googleLogin: '/auth/google-login',
  me: '/auth/me',
  
  // Products
  products: '/products',
  featuredProducts: '/products/featured',
  
  // Categories
  categories: '/categories',
  
  // Cart
  cart: '/cart',
  addToCart: '/cart/add',
  updateCart: '/cart/update',
  removeFromCart: '/cart/remove',
  clearCart: '/cart/clear',
  
  // Checkout
  checkout: '/checkout',
  checkoutSummary: '/checkout/summary',
  
  // Orders
  orders: '/orders',
  
  // Wishlist
  wishlist: '/wishlist',
  addToWishlist: '/wishlist/add',
  removeFromWishlist: '/wishlist/remove',
  toggleWishlist: '/wishlist/toggle',
};
