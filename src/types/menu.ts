export type CategoryId = 'all' | 'burgers' | 'pizzas' | 'lavash' | 'drinks';

export type FoodCategoryId = Exclude<CategoryId, 'all'>;

export interface MenuItemAddon {
  id: string;
  label: string;
  price: number;
}

export interface MenuItem {
  id: string;
  category: FoodCategoryId;
  name: string;
  description: string;
  fullDescription: string;
  price: number;
  weight: string;
  prepTime: string;
  image: string;
  popular?: boolean;
  addons?: MenuItemAddon[];
}

export interface CartItem {
  key: string;
  item: MenuItem;
  quantity: number;
  selectedAddon?: MenuItemAddon | null;
  note?: string;
}

export type PaymentMethod = 'cash' | 'card';

export type OrderStatus = 'accepted' | 'preparing' | 'delivering';

export interface TelegramConfig {
  botToken: string;
  chatId: string;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  phone: string;
  address: string;
  paymentMethod: PaymentMethod;
  estimatedMinutes: string;
  status: OrderStatus;
  telegramMode?: 'telegram' | 'demo' | 'error';
  telegramError?: string;
}

export type BottomTab = 'menu' | 'search' | 'orders' | 'admin' | 'cart';
