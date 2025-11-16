import { ApiResponse, PaginatedResponse, User, Product, Category, Tag, Cart, CartItem, Order, CustomDesign, Address, Review, ProductVariant, ParcelLocker } from '../types/api';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api/v1').replace(/\/$/, '');

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = endpoint.startsWith('http')
      ? endpoint
      : `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

    const headers: HeadersInit = {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers || {}),
    };

    const response = await fetch(url, {
      credentials: 'include',
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Network error' }));
      throw new Error(errorData.message || `HTTP ${response.status}`);
    }

    return await response.json();
  }


  // Auth endpoints
  auth = {
    register: (data: { email: string; password: string; firstName: string; lastName: string; phone?: string }) =>
      this.request<ApiResponse<User>>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    login: (data: { email: string; password: string }) =>
      this.request<ApiResponse<User>>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    logout: () =>
      this.request<ApiResponse<null>>('/auth/logout', { method: 'POST' }),

    getMyAccount: () =>
      this.request<ApiResponse<User>>('/auth/my-account'),

    refreshToken: () =>
      this.request<ApiResponse<User>>('/auth/refresh', { method: 'POST' }),
  };

  // User endpoints
  users = {
    getMyAccount: () =>
      this.request<ApiResponse<User>>('/users/my-account'),

    updateMyAccount: (data: Partial<User>) =>
      this.request<ApiResponse<User>>('/users/my-account', {
        method: 'PUT',
        body: JSON.stringify(data),
      }),

    changePassword: (data: { currentPassword: string; newPassword: string }) =>
      this.request<ApiResponse<null>>('/users/my-account/change-password', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    getAddresses: () =>
      this.request<ApiResponse<Address[]>>('/users/my-account/addresses'),

    createAddress: (data: Omit<Address, 'id' | 'userId'>) =>
      this.request<ApiResponse<Address>>('/users/my-account/addresses', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    updateAddress: (id: string, data: Partial<Address>) =>
      this.request<ApiResponse<Address>>(`/users/my-account/addresses/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),

    deleteAddress: (id: string) =>
      this.request<ApiResponse<null>>(`/users/my-account/addresses/${id}`, {
        method: 'DELETE',
      }),

    getFavorites: () =>
      this.request<ApiResponse<Product[]>>('/users/my-account/favorites'),

    addToFavorites: (productId: string) =>
      this.request<ApiResponse<null>>(`/users/my-account/favorites/${productId}`, {
        method: 'POST',
      }),

    removeFromFavorites: (productId: string) =>
      this.request<ApiResponse<null>>(`/users/my-account/favorites/${productId}`, {
        method: 'DELETE',
      }),
  };

  // Product endpoints
  products = {
    getProducts: (params?: {
      page?: number;
      size?: number;
      categorySlug?: string;
      tag?: string;
      personalizable?: boolean;
      minPrice?: number;
      maxPrice?: number;
      sort?: string;
      search?: string;
    }) => {
      const searchParams = new URLSearchParams();
      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            searchParams.append(key, value.toString());
          }
        });
      }
      const queryString = searchParams.toString();
      return this.request<PaginatedResponse<Product>>(`/products${queryString ? `?${queryString}` : ''}`);
    },

    getProduct: (slug: string) =>
      this.request<Product>(`/products/${slug}`),

    getProductVariants: (productId: string) =>
      this.request<ApiResponse<ProductVariant[]>>(`/products/${productId}/variants`),

    getProductReviews: (productId: string) =>
      this.request<ApiResponse<Review[]>>(`/products/${productId}/reviews`),
  };

  // Category endpoints
  categories = {
    getCategories: () =>
     this.request<{ items: Category[] }>('/categories'),
  };

  // Tag endpoints
  tags = {
    getTags: () =>
      this.request<ApiResponse<Tag[]>>('/tags'),
  };

  // Cart endpoints
   // Cart endpoints
  cart = {
    // GET /cart – JWT (zalogowany) albo Cart-Token (gość)
    getCart: (guestCartToken?: string | null) => {
      const headers: Record<string, string> = {};
      if (guestCartToken) {
        headers['Cart-Token'] = guestCartToken;
      }

      return this.request<ApiResponse<Cart>>('/cart', {
        headers,
      });
    },

    // POST /cart – utworzenie koszyka gościa (opcjonalnie z sessionId)
    createGuestCart: (sessionId?: string) =>
      this.request<ApiResponse<Cart>>('/cart', {
        method: 'POST',
        body: sessionId ? JSON.stringify({ sessionId }) : undefined,
      }),

    // POST /cart/items – dodanie produktu, identyfikacja po JWT albo Cart-Token
    addItem: (
      data: { productId: string; variantId?: string; quantity: number },
      guestCartToken?: string | null
    ) =>
      this.request<ApiResponse<CartItem>>('/cart/items', {
        method: 'POST',
        headers: guestCartToken ? { 'Cart-Token': guestCartToken } : undefined,
        body: JSON.stringify(data),
      }),

    // PATCH /cart/items/{itemId} – zmiana ilości
    updateItem: (
      itemId: string,
      data: { quantity: number },
      guestCartToken?: string | null
    ) =>
      this.request<ApiResponse<CartItem>>(`/cart/items/${itemId}`, {
        method: 'PATCH',
        headers: guestCartToken ? { 'Cart-Token': guestCartToken } : undefined,
        body: JSON.stringify(data),
      }),

    // DELETE /cart/items/{itemId}
    removeItem: (itemId: string, guestCartToken?: string | null) =>
      this.request<ApiResponse<null>>(`/cart/items/${itemId}`, {
        method: 'DELETE',
        headers: guestCartToken ? { 'Cart-Token': guestCartToken } : undefined,
      }),

    // POST /cart/merge – po zalogowaniu, scalanie z koszykiem zalogowanego
    mergeCart: (guestCartToken: string) =>
      this.request<ApiResponse<Cart>>('/cart/merge', {
        method: 'POST',
        body: JSON.stringify({ guestCartToken }),
      }),
  };


  // Checkout endpoints
  checkout = {
    getSummary: () =>
      this.request<ApiResponse<any>>('/checkout/summary'),

    createOrder: (data: {
      shippingAddressId: string;
      billingAddressId: string;
      paymentMethod: string;
      shippingMethod: string;
    }) =>
      this.request<ApiResponse<Order>>('/checkout', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    getOrder: (orderNumber: string) =>
      this.request<ApiResponse<Order>>(`/checkout/${orderNumber}`),
  };

  // Order endpoints
  orders = {
    getOrders: () =>
      this.request<ApiResponse<Order[]>>('/orders'),

    getOrder: (orderNumber: string) =>
      this.request<ApiResponse<Order>>(`/orders/${orderNumber}`),
  };

  // Payment endpoints
  payments = {
    initPayment: (data: { orderNumber: string; paymentMethod: string; returnUrl: string }) =>
      this.request<ApiResponse<{ paymentUrl: string }>>('/payments/init', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    getPaymentStatus: (orderNumber: string) =>
      this.request<ApiResponse<{ status: string }>>(`/payments/${orderNumber}`),
  };

  // Custom Design endpoints
  customDesigns = {
    getDesigns: () =>
      this.request<ApiResponse<CustomDesign>>('/custom-designs'),

    createDesign: (data: { title: string; description: string; designDetails?: string }) =>
      this.request<ApiResponse<CustomDesign>>('/custom-designs', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    getDesign: (designId: string) =>
      this.request<ApiResponse<CustomDesign>>(`/custom-designs/${designId}`),
  };

  // Parcel Locker endpoints
  parcelLockers = {
    getLockers: () =>
      this.request<ApiResponse<ParcelLocker>>('/parcel-lockers'),
  };

  // Settings endpoints
  settings = {
    getPublicSettings: () =>
      this.request<ApiResponse<any>>('/settings/public'),
  };
}

export const apiClient = new ApiClient(API_BASE_URL);