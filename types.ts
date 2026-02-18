// types.ts
export interface UserAddress {
  state: string;
  district: string;
  line: string;
}

export interface UserData {
  uid: string;
  name: string;
  mobile: string;
  email: string;
  pincode: string;
  address: UserAddress;
  createdAt: string;
}

export interface DishPrice {
  final: number;
  restaurantPrice: number;
  adminFee: number;
}

export interface Dish {
  key: string;
  name: string;
  price: DishPrice; // This is the final price before discount
  customerPrice: number; // This is the price after discount, shown to customer
  discount?: number;
  unit: string;
  description: string;
  imageUrl?: string;
  images?: string[];
  categoryId?: string;
  pincode?: string; // ALL or specific pincode
  isInStock?: boolean;
}

export interface Category {
  id: string;
  name: string;
  imageUrl?: string;
}

export interface Banner {
  downloadURL: string;
  title: string;
}

export interface CartItem {
  id: string;
  name: string;
  price: number; // Discounted price
  img?: string;
  quantity: number;
}

export type OrderStatus =
  | 'PLACED'
  | 'ACCEPTED'
  | 'PREPARING'
  | 'READY_FOR_PICKUP'
  | 'PICKED_UP'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'CANCELLED_BY_DP'
  | 'CANCELLED_NO_ITEMS'
  | 'CANCELLED_BY_ADMIN';

export type CustomerOrderStatus =
  | 'Placed'
  | 'Preparing'
  | 'On Way'
  | 'Done'
  | 'Cancelled'
  | 'Cancelled (DP)'
  | 'Cancelled (No Items)'
  | 'Cancelled (Admin)'
  | 'Processing';

export interface OrderItemStored {
  id: string;
  name: string;
  price: string; // Discounted price (string for fixed decimal)
  img?: string;
  quantity: number;
  restaurantPrice: string; // string for fixed decimal
  adminFee: string; // string for fixed decimal
  status?: 'CANCELLED_OUT_OF_STOCK'; // For items removed from order by admin/dp
}

export interface DriverDetails {
  name: string;
  mobile: string;
  imageUrl: string;
}

export interface Order {
  k: string; // Firebase key
  userId: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  items: OrderItemStored[];
  subtotal: string;
  deliveryFee: string;
  total: string;
  status: OrderStatus;
  customerStatus: CustomerOrderStatus; // Derived status for customer UI
  method: 'COD'; // Fixed payment method
  timestamp: number;
  dboyId?: string;
  driverDetails?: DriverDetails;
  cancellationReason?: string;
}

export interface WishlistItem {
  key: string; // Dish key
  name: string;
  price: number; // Discounted price
  imageUrl?: string;
  discount?: number;
  unit?: string;
}

export interface AdminSettings {
  theme?: {
    customerThemeColor?: string;
  };
  delivery?: {
    deliveryFee?: number;
    freeDeliveryThreshold?: number;
  };
}
