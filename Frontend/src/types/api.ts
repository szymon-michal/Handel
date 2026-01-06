// API Types based on backend schema
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  dateJoined: string;
  lastLogin?: string;
  isActive: boolean;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface RefreshTokenResponse {
  accessToken: string;
}

export interface Address {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  company?: string;
  street: string;
  city: string;
  postalCode: string;
  country: string;
  phone?: string;
  isDefault: boolean;
  type: 'billing' | 'shipping';
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  parentId?: string;
  imageUrl?: string;
  isActive: boolean;
  sortOrder: number;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
  color?: string;
}

export interface ProductImage {
  id: string;
  productId: string;
  url: string;
  altText?: string;
  isMain: boolean;
  sortOrder: number;
  imageType: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription?: string;
  basePrice: number;
  isPersonalizable: boolean;
  isActive: boolean;
  categoryId: string;
  category: Category;
  tags: Tag[];
  mainImageUrl?: string;
  images: ProductImage[];
  createdAt: string;
  updatedAt: string;
}

export interface ProductVariant {
  id: string;
  productId: string;
  size: string;
  material: string;
  orientation: string;
  priceModifier: number;
  stockQuantity: number;
  isActive: boolean;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
  isVerified: boolean;
}

export interface CartItem {
  id: string;
  productId: string;
  product: Product;
  variantId?: string;
  variant?: ProductVariant;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
   customDesignId?: string;
   status?: string;
   isPendingQuote?: boolean;
}

export interface Cart {
  id: string;
  sessionId?: string;
  userId?: string;
  items: CartItem[];
  itemsAmount?: number | string;
  shippingCostEstimate?: number | string;
  totalAmount: number | string;
  itemCount?: number;
  cartToken?: string;
   hasPendingCustomDesign?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  status: string;
  totalAmount: number;
  shippingAmount: number;
  taxAmount: number;
  items: CartItem[];
  shippingAddress: Address;
  billingAddress: Address;
  paymentMethod: string;
  paymentStatus: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomDesign {
  id: string;
  userId: string;
  title: string;
  description: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'DELIVERED' | 'SENT';
  designDetails?: string;
  estimatedPrice?: number;
  finalPrice?: number;
  createdAt: string;
  updatedAt: string;
}

export interface ParcelLocker {
  id: string;
  name: string;
  address: string;
  city: string;
  postalCode: string;
  provider: string;
  isActive: boolean;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  size: number;
  pages: number;
}