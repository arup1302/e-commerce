import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL, ENDPOINTS } from '../config/api';

class ApiService {
  private token: string | null = null;

  async setToken(token: string | null) {
    this.token = token;
    if (token) {
      await AsyncStorage.setItem('authToken', token);
    } else {
      await AsyncStorage.removeItem('authToken');
    }
  }

  async getToken(): Promise<string | null> {
    if (!this.token) {
      this.token = await AsyncStorage.getItem('authToken');
    }
    return this.token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = await this.getToken();
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'An error occurred');
    }

    return data;
  }

  // Auth
  async register(email: string, password: string, name: string) {
    return this.request<{ user: any; token: string }>(ENDPOINTS.register, {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    });
  }

  async login(email: string, password: string) {
    return this.request<{ user: any; token: string }>(ENDPOINTS.login, {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async googleLogin(email: string, name: string, googleId: string, avatar?: string) {
    return this.request<{ user: any; token: string }>(ENDPOINTS.googleLogin, {
      method: 'POST',
      body: JSON.stringify({ email, name, googleId, avatar }),
    });
  }

  async getMe() {
    return this.request<{ user: any }>(ENDPOINTS.me);
  }

  // Products
  async getProducts(params?: {
    category?: string;
    search?: string;
    featured?: boolean;
    page?: number;
    limit?: number;
  }) {
    const queryParams = new URLSearchParams();
    if (params?.category) queryParams.append('category', params.category);
    if (params?.search) queryParams.append('search', params.search);
    if (params?.featured) queryParams.append('featured', 'true');
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    
    const query = queryParams.toString();
    return this.request<{ products: any[]; pagination: any }>(
      `${ENDPOINTS.products}${query ? `?${query}` : ''}`
    );
  }

  async getFeaturedProducts() {
    return this.request<{ products: any[] }>(ENDPOINTS.featuredProducts);
  }

  async getProduct(id: string) {
    return this.request<{ product: any }>(`${ENDPOINTS.products}/${id}`);
  }

  // Categories
  async getCategories() {
    return this.request<{ categories: any[] }>(ENDPOINTS.categories);
  }

  // Cart
  async getCart() {
    return this.request<{ cart: any }>(ENDPOINTS.cart);
  }

  async addToCart(productId: string, quantity: number = 1) {
    return this.request<{ cart: any }>(ENDPOINTS.addToCart, {
      method: 'POST',
      body: JSON.stringify({ productId, quantity }),
    });
  }

  async updateCartItem(productId: string, quantity: number) {
    return this.request<{ cart: any }>(ENDPOINTS.updateCart, {
      method: 'PUT',
      body: JSON.stringify({ productId, quantity }),
    });
  }

  async removeFromCart(productId: string) {
    return this.request<{ cart: any }>(`${ENDPOINTS.removeFromCart}/${productId}`, {
      method: 'DELETE',
    });
  }

  async clearCart() {
    return this.request<{ cart: any }>(ENDPOINTS.clearCart, {
      method: 'DELETE',
    });
  }

  // Checkout
  async getCheckoutSummary() {
    return this.request<{ summary: any }>(ENDPOINTS.checkoutSummary);
  }

  async checkout(shippingAddress: any) {
    return this.request<{ order: any }>(ENDPOINTS.checkout, {
      method: 'POST',
      body: JSON.stringify({ shippingAddress }),
    });
  }

  // Orders
  async getOrders(userId: string) {
    return this.request<{ orders: any[] }>(`${ENDPOINTS.orders}/${userId}`);
  }

  async getOrderDetail(orderId: string) {
    return this.request<{ order: any }>(`${ENDPOINTS.orders}/detail/${orderId}`);
  }

  // Wishlist
  async getWishlist() {
    return this.request<{ wishlist: any }>(ENDPOINTS.wishlist);
  }

  async toggleWishlist(productId: string) {
    return this.request<{ wishlist: any; added: boolean }>(ENDPOINTS.toggleWishlist, {
      method: 'POST',
      body: JSON.stringify({ productId }),
    });
  }
}

export const api = new ApiService();

// Checkout API helpers
export const checkoutAPI = {
  async processCheckout(orderData: { shippingAddress: any; paymentMethod: string }) {
    // Map frontend field names to backend expected names
    const backendAddress = {
      fullName: orderData.shippingAddress.fullName,
      street: orderData.shippingAddress.address, // frontend uses 'address', backend expects 'street'
      city: orderData.shippingAddress.city,
      state: orderData.shippingAddress.state,
      zipCode: orderData.shippingAddress.zipCode,
      country: orderData.shippingAddress.country,
      phone: orderData.shippingAddress.phone,
    };
    return api.checkout(backendAddress);
  },
  async getSummary() {
    return api.getCheckoutSummary();
  },
};
