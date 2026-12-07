export type BusinessType = 'bar' | 'liquor_shop';
export type PortalType = 'entry' | 'admin' | 'owner' | 'staff';
export type Language = 'en' | 'kn';
export type ThemeMode = 'light' | 'dark';

export type ModuleKey =
  | 'billing'
  | 'inventory'
  | 'purchases'
  | 'suppliers'
  | 'employees'
  | 'expenses'
  | 'reconciliation'
  | 'reports'
  | 'table_management'
  | 'peg_management'
  | 'food_beverage'
  | 'kot'
  | 'shift_management'
  | 'bottle_billing'
  | 'barcode_scanning'
  | 'brand_management'
  | 'credit_management';

export interface ModuleDefinition {
  key: ModuleKey;
  name: string;
  nameKn: string;
  category: 'core' | 'bar' | 'liquor_shop';
  description: string;
  recommendedFor: BusinessType[];
  monthlyAddonPrice: number;
}

export type SubscriptionPlanId = 'starter' | 'pro' | 'enterprise';

export interface SubscriptionPlan {
  id: SubscriptionPlanId;
  name: string;
  audience: string;
  monthlyPrice: number;
  annualPrice: number;
  maxStaff: number;
  maxProducts: number;
  maxTerminals: number;
  supportSla: string;
  features: string[];
}

export interface Business {
  id: string;
  code: string;
  name: string;
  type: BusinessType;
  status: 'active' | 'inactive' | 'trial';
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  city: string;
  address: string;
  gstin: string;
  exciseLicense: string;
  planId: SubscriptionPlanId;
  monthlyFee: number;
  renewalDate: string;
  registeredAt: string;
  enabledModules: ModuleKey[];
  taxRate: number;
  receiptFooter: string;
}

export interface PegOption {
  sizeMl: number;
  label: string;
  price: number;
}

export interface Product {
  id: string;
  businessId: string;
  name: string;
  brand: string;
  sku: string;
  barcode?: string;
  category: string;
  itemKind: 'liquor' | 'beer' | 'wine' | 'food' | 'mixer';
  bottleSizeMl?: number;
  price: number; // Default selling price (Bottle MRP for liquor shop or standard serve/food price for bar)
  costPrice: number;
  mrp: number;
  taxPercent: number;
  stockQty: number; // Bottles or units
  openStockMl?: number; // For bar open bottles
  reorderLevel: number;
  pegOptions?: PegOption[]; // For bar spirits
  active: boolean;
}

export interface BarTable {
  id: string;
  businessId: string;
  name: string;
  section: 'Main Hall' | 'AC Lounge' | 'Rooftop' | 'VIP Cabin';
  seats: number;
  status: 'available' | 'occupied' | 'billed' | 'reserved';
  currentCart: CartItem[];
  kotsSent: KotTicket[];
  openedAt?: string;
  captainName?: string;
  reservedFor?: string;
}

export interface KotTicket {
  id: string;
  kotNumber: string;
  tableId: string;
  tableName: string;
  createdAt: string;
  items: {
    name: string;
    variant?: string;
    qty: number;
    station: 'Kitchen' | 'Bar Counter';
  }[];
  status: 'sent' | 'preparing' | 'served';
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  name: string;
  brand: string;
  itemKind: Product['itemKind'];
  variantLabel?: string; // e.g., "60ml Peg" or "750ml Bottle"
  pegMl?: number;
  unitPrice: number;
  qty: number;
  taxPercent: number;
}

export type PaymentMethod = 'cash' | 'upi' | 'card' | 'split' | 'credit';

export interface SplitPaymentDetail {
  cash: number;
  upi: number;
  card: number;
}

export interface Bill {
  id: string;
  billNumber: string;
  businessId: string;
  createdAt: string;
  staffId: string;
  staffName: string;
  shiftId?: string;
  tableName?: string;
  customerName?: string;
  customerId?: string;
  items: CartItem[];
  subtotal: number;
  discountPercent: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  splitDetail?: SplitPaymentDetail;
  billingSource: 'barcode' | 'counter' | 'table';
  status: 'completed' | 'cancelled' | 'returned';
  cancellationReason?: string;
  cancelledBy?: string;
  cancelledAt?: string;
}

export interface Supplier {
  id: string;
  businessId: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  gstin: string;
  category: string;
  outstandingBalance: number;
  city: string;
}

export interface PurchaseOrder {
  id: string;
  invoiceNumber: string;
  businessId: string;
  supplierId: string;
  supplierName: string;
  date: string;
  items: {
    productId: string;
    productName: string;
    qty: number;
    unitCost: number;
    total: number;
  }[];
  totalAmount: number;
  paymentStatus: 'paid' | 'pending' | 'partial';
}

export interface Employee {
  id: string;
  businessId: string;
  name: string;
  role: 'Manager' | 'Senior Cashier' | 'Cashier' | 'Bartender' | 'Floor Captain';
  phone: string;
  pin: string;
  status: 'active' | 'inactive';
  maxDiscountPercent: number;
  canCancelBill: boolean;
  canAllowCredit: boolean;
  shiftPreference: 'Morning' | 'Evening' | 'Night';
  monthlySalary: number;
}

export interface Expense {
  id: string;
  businessId: string;
  date: string;
  category: 'Excise & License' | 'Utilities' | 'Kitchen & Mixers' | 'Staff & Welfare' | 'Maintenance' | 'Packaging';
  description: string;
  amount: number;
  paymentMode: 'cash' | 'upi' | 'bank';
  recordedBy: string;
}

export interface CreditCustomer {
  id: string;
  businessId: string;
  name: string;
  phone: string;
  creditLimit: number;
  currentBalance: number;
  lastPaymentDate: string;
  notes?: string;
}

export interface StockReconciliationEntry {
  id: string;
  businessId: string;
  date: string;
  productId: string;
  productName: string;
  unitLabel: string;
  systemQty: number;
  physicalQty: number;
  variance: number;
  varianceValue: number;
  auditedBy: string;
  notes: string;
}

export interface ShiftSession {
  id: string;
  businessId: string;
  staffId: string;
  staffName: string;
  startedAt: string;
  endedAt?: string;
  status: 'open' | 'closed';
  openingCash: number;
  closingCash?: number;
  expectedCash: number;
  cashDrops: { id: string; time: string; type: 'in' | 'out'; amount: number; reason: string }[];
  totalBills: number;
  cashSales: number;
  upiSales: number;
  cardSales: number;
  creditSales: number;
}

export interface CustomisationRequest {
  id: string;
  businessId: string;
  businessName: string;
  businessType: BusinessType;
  title: string;
  description: string;
  moduleKey?: ModuleKey;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'approved' | 'in_development' | 'completed' | 'rejected';
  requestedAt: string;
  estimatedCost?: number;
  adminNotes?: string;
}

export interface SupportTicket {
  id: string;
  ticketNo: string;
  businessId: string;
  businessName: string;
  subject: string;
  category: 'Billing POS' | 'Printer & Barcode' | 'Subscription' | 'Module Config' | 'Reports';
  priority: 'low' | 'medium' | 'high';
  status: 'open' | 'in_progress' | 'resolved';
  createdAt: string;
  messages: {
    id: string;
    sender: 'customer' | 'admin';
    author: string;
    text: string;
    timestamp: string;
  }[];
}

export interface PlatformActivity {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  target: string;
  category: 'registration' | 'module' | 'subscription' | 'customisation' | 'support';
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}
