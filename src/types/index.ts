export type Role = 'super_admin' | 'store_owner';

export interface AuthUser {
  id: string;
  username: string;
  role: Role;
  storeId?: string;
  storeName?: string;
  isFirstLogin?: boolean;
}

export interface Store {
  id: string;
  name: string;
  username: string;
  password: string;
  tempPassword: string;
  isFirstLogin: boolean;
  phone: string;
  createdAt: string;
}

export interface Product {
  id: string;
  storeId: string;
  brand: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: string;
  emoji: string;
  tintColors: [string, string];
  active: boolean;
  rating: number;
  reviewCount: number;
  badge?: string;
  badgeColor?: string;
  createdAt: string;
}

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  qty: number;
  emoji: string;
}

export interface Order {
  id: string;
  storeId: string;
  customerId: string;
  customerName: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  shippingAddress: string;
  promoCode?: string;
  discount?: number;
  createdAt: string;
  eta: string;
}

export interface Review {
  id: string;
  productId: string;
  productName: string;
  storeId: string;
  author: string;
  avatar: string;
  rating: number;
  text: string;
  date: string;
  verified: boolean;
  helpful: number;
  reply?: string;
}

export interface ChatMessage {
  id: string;
  text: string;
  fromCustomer: boolean;
  createdAt: string;
}

export interface ChatThread {
  id: string;
  storeId: string;
  customerId: string;
  customerName: string;
  lastMessage: string;
  updatedAt: string;
  unread: number;
  messages: ChatMessage[];
}

export interface StorySlide {
  id: string;
  productId?: string;
  headline: string;
  sub: string;
  tintColors: [string, string];
}

export interface Highlight {
  id: string;
  label: string;
  emoji: string;
  ring: boolean;
  tintColors: [string, string];
  stories: StorySlide[];
}

export interface Banner {
  id: string;
  title: string;
  gradColors: [string, string];
  glyph: string;
  productId?: string;
  active: boolean;
}

export interface Category {
  id: string;
  label: string;
  emoji: string;
  order: number;
  fixed?: boolean;
}

export interface PromoCode {
  id: string;
  code: string;
  discount: number;
  type: 'percent' | 'fixed';
  minOrder?: number;
  maxUses?: number;
  uses: number;
  active: boolean;
  expiresAt?: string;
  createdAt: string;
}
