import { ApiResponse, PaginatedResponse, User, Product, Category, Tag, Cart, CartItem, Order, CustomDesign, Address, Review, ProductVariant, ParcelLocker, AuthTokens, RefreshTokenResponse } from '../types/api';

const DEFAULT_RELATIVE_BASE_URL = '/api/v1';
const DEFAULT_ABSOLUTE_BASE_URL = 'http://localhost:8000/api/v1';

const resolveBaseUrl = () => {
  const envBase = import.meta.env.VITE_API_BASE_URL?.trim();
  if (envBase) {
    if (
      typeof window !== 'undefined' &&
      envBase.includes('dekorillo-backend') &&
      window.location.hostname !== 'dekorillo-backend'
    ) {
      return import.meta.env.DEV ? DEFAULT_RELATIVE_BASE_URL : DEFAULT_ABSOLUTE_BASE_URL;
    }
    return envBase;
  }

  if (import.meta.env.DEV) {
    return DEFAULT_RELATIVE_BASE_URL;
  }

  return DEFAULT_ABSOLUTE_BASE_URL;
};

const API_BASE_URL = resolveBaseUrl();

const ACCESS_TOKEN_KEY = 'accessToken';
const REFRESH_TOKEN_KEY = 'refreshToken';

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async refreshAccessToken(): Promise<string | null> {
    const refreshToken = typeof localStorage !== 'undefined' ? localStorage.getItem(REFRESH_TOKEN_KEY) : null;
    if (!refreshToken) return null;

    try {
      const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
        credentials: 'include',
      });

      if (!res.ok) {
        return null;
      }

      const data = await res.json();
      const newAccessToken = (data as any).accessToken ?? (data as any).token ?? null;
      if (newAccessToken && typeof localStorage !== 'undefined') {
        localStorage.setItem(ACCESS_TOKEN_KEY, newAccessToken);
      }
      return newAccessToken;
    } catch (err) {
      return null;
    }
  }

  private async request<T>(endpoint: string, options: RequestInit = {}, hasRetried = false): Promise<T> {
    const url = endpoint.startsWith('http')
      ? endpoint
      : `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

    const method = options.method ?? 'GET';
    const body = options.body;
    const isFormData = body instanceof FormData;

    const token = typeof localStorage !== 'undefined' ? localStorage.getItem(ACCESS_TOKEN_KEY) : null;

    const requestHeaders: HeadersInit = {
      ...(body && !isFormData ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    };

    const response = await fetch(url.toString(), {
      method,
      headers: requestHeaders,
      body,
      signal: options?.signal,
      credentials: 'include',
    });

    if (response.status === 401 && !hasRetried) {
      const refreshed = await this.refreshAccessToken();
      if (refreshed) {
        return this.request<T>(endpoint, options, true);
      }
    }

    if (!response.ok) {
      // Some error responses may be empty; guard json parsing
      const errorData = await response
        .json()
        .catch(() => ({ message: 'Network error' }));
      throw new Error(errorData.message || `HTTP ${response.status}`);
    }

    // 204 No Content should not be parsed as JSON
    if (response.status === 204) {
      return null as unknown as T;
    }

    // If response has no body, return null
    const text = await response.text();
    if (!text) {
      return null as unknown as T;
    }

    return JSON.parse(text) as T;
  }

  private appendSessionId(endpoint: string, token?: string | null) {
    if (!token) return endpoint;
    return `${endpoint}${endpoint.includes('?') ? '&' : '?'}sessionId=${encodeURIComponent(token)}`;
  }


  // Auth endpoints
  auth = {
    register: (data: { email: string; password: string; firstName: string; lastName: string; phone?: string }) =>
      this.request<ApiResponse<User> | User>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    login: (data: { email: string; password: string }) =>
      this.request<AuthTokens>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    logout: () =>
      this.request<ApiResponse<null>>('/auth/logout', { method: 'POST' }),

    getMyAccount: () =>
      this.request<ApiResponse<User> | User>('/auth/my-account'),

    refreshToken: () =>
      this.request<RefreshTokenResponse>('/auth/refresh', { method: 'POST' }),
  };

  // User endpoints
  users = {
    // Backend nie ma GET /users/my-account, tylko /auth/my-account
    getMyAccount: () =>
      this.request<ApiResponse<User> | User>('/auth/my-account'),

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
      this.request<ApiResponse<null>>('/users/my-account/favorites', {
        method: 'POST',
        body: JSON.stringify({ productId }),
        headers: {
          'Content-Type': 'application/json',
        },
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
    getCart: (guestCartToken?: string | null) =>
      this.request<ApiResponse<Cart>>(this.appendSessionId('/cart', guestCartToken)),

    // POST /cart – utworzenie koszyka gościa (opcjonalnie z sessionId)
    createGuestCart: (sessionId?: string) =>
      this.request<ApiResponse<Cart>>('/cart', {
        method: 'POST',
        body: JSON.stringify({
          sessionId:
            sessionId ??
            (typeof crypto !== 'undefined' && 'randomUUID' in crypto
              ? `guest-${crypto.randomUUID()}`
              : `guest-${Date.now()}`),
        }),
      }),

    // POST /cart/items – dodanie produktu, identyfikacja po JWT albo Cart-Token
    addItem: async (
      data: { productId: string | number; variantId?: string | number; quantity: number },
      guestCartToken?: string | null
    ) => {
      const payload = { ...data };

      if (!payload.variantId) {
        try {
          const variantsResponse = await this.products.getProductVariants(String(payload.productId));
          const variants =
            (variantsResponse as any).items ??
            (variantsResponse as any).data ??
            variantsResponse ??
            [];
          if (variants.length > 0) {
            payload.variantId = variants[0].id;
          }
        } catch (error) {
          console.warn('[apiClient.cart.addItem] Failed to auto-select variant:', error);
        }
      }

      return this.request<ApiResponse<CartItem>>(this.appendSessionId('/cart/items', guestCartToken), {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    },

    // PATCH /cart/items/{itemId} – zmiana ilości
    updateItem: (
      itemId: string,
      data: { quantity: number },
      guestCartToken?: string | null
    ) =>
      this.request<ApiResponse<CartItem>>(this.appendSessionId(`/cart/items/${itemId}`, guestCartToken), {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),

    // DELETE /cart/items/{itemId}
    removeItem: (itemId: string, guestCartToken?: string | null) =>
      this.request<ApiResponse<null>>(this.appendSessionId(`/cart/items/${itemId}`, guestCartToken), {
        method: 'DELETE',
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
      cartId: number;
      shippingMethod: string;
      paymentMethod: string;
      shippingAddress: {
        firstName: string;
        lastName: string;
        street: string;
        postalCode: string;
        city: string;
        country: string;
      };
      billingAddress: {
        firstName: string;
        lastName: string;
        street: string;
        postalCode: string;
        city: string;
        country: string;
      };
      parcelLockerId?: number;
    }) =>
      this.request<ApiResponse<Order>>('/orders', {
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

    createDesign: (data: { title: string; description: string; baseProductId?: number; variantId?: number; fileUrl?: string }) =>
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