export type Language = 'en' | 'hi' | 'te' | 'kn';

export interface GroceryItem {
  id: string;
  name: string;
  category: string;
  price: number; // in INR (₹)
  stock: number; // current availability
  unit: string;  // kg, packet, liter, bottle, dozen, etc.
  threshold: number; // minimum quantity for alert
  localNames: {
    en: string;
    hi: string;
    te: string;
    kn: string;
  };
  iconName: string; // lucide icon identifier
}

export interface OrderItem {
  itemId: string;
  name: string;
  quantity: number;
  pricePerUnit: number;
  total: number;
  unit: string;
}

export interface CustomerOrder {
  id: string;
  invoiceId: string;
  customerName: string;
  customerPhone: string;
  items: OrderItem[];
  totalAmount: number;
  discount: number; // absolute value in INR
  finalAmount: number;
  paymentMode: 'Cash' | 'UPI' | 'Card';
  status: 'Pending' | 'Completed' | 'Cancelled';
  date: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
}

export interface TranslationDict {
  appName: string;
  dashboard: string;
  inventory: string;
  pos: string;
  orders: string;
  analytics: string;
  aiAssistant: string;
  searchPlaceholder: string;
  allCategories: string;
  lowStockAlert: string;
  ownerAccess: string;
  ownerModeActive: string;
  exitOwnerMode: string;
  enterPin: string;
  invalidPin: string;
  editItem: string;
  addItem: string;
  itemName: string;
  categoryLabel: string;
  priceLabel: string;
  stockLabel: string;
  thresholdLabel: string;
  save: string;
  cancel: string;
  delete: string;
  unitLabel: string;
  outOfStock: string;
  lowStockCount: string;
  posCheckout: string;
  selectProduct: string;
  addToCart: string;
  cart: string;
  emptyCart: string;
  customerDetails: string;
  customerNameLabel: string;
  phoneLabel: string;
  paymentMethod: string;
  cashPayment: string;
  upiPayment: string;
  cardPayment: string;
  applyDiscount: string;
  placeOrder: string;
  total: string;
  discountLabel: string;
  payableAmount: string;
  receiptHeader: string;
  receiptNumber: string;
  dateLabel: string;
  printReceipt: string;
  close: string;
  thankYouMessage: string;
  backToPos: string;
  todaysRevenue: string;
  totalOrders: string;
  lowStockItems: string;
  activeItems: string;
  revenueTrend: string;
  categorySales: string;
  revenueByDay: string;
  recentOrders: string;
  aiBotName: string;
  aiPlaceholder: string;
  aiWelcome: string;
}
