import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  BarTable,
  Bill,
  Business,
  BusinessType,
  CartItem,
  CreditCustomer,
  CustomisationRequest,
  Employee,
  Expense,
  KotTicket,
  Language,
  ModuleKey,
  PaymentMethod,
  PlatformActivity,
  PortalType,
  Product,
  PurchaseOrder,
  ShiftSession,
  SplitPaymentDetail,
  StockReconciliationEntry,
  SubscriptionPlanId,
  Supplier,
  SupportTicket,
  ThemeMode,
  ToastMessage,
} from '../types';
import {
  DEFAULT_MODULES_BY_TYPE,
  SEED_ACTIVITIES,
  SEED_BILLS,
  SEED_BUSINESSES,
  SEED_CREDIT_CUSTOMERS,
  SEED_CUSTOMISATION_REQUESTS,
  SEED_EMPLOYEES,
  SEED_EXPENSES,
  SEED_PRODUCTS,
  SEED_PURCHASES,
  SEED_RECONCILIATIONS,
  SEED_SHIFTS,
  SEED_SUPPLIERS,
  SEED_SUPPORT_TICKETS,
  SEED_TABLES,
  SUBSCRIPTION_PLANS,
} from '../data/seedData';

const STORAGE_KEY = 'quickbill_saas_demo_v1';

interface PersistedState {
  businesses: Business[];
  products: Product[];
  tables: BarTable[];
  employees: Employee[];
  bills: Bill[];
  suppliers: Supplier[];
  purchases: PurchaseOrder[];
  expenses: Expense[];
  creditCustomers: CreditCustomer[];
  reconciliations: StockReconciliationEntry[];
  shifts: ShiftSession[];
  customisationRequests: CustomisationRequest[];
  supportTickets: SupportTicket[];
  activities: PlatformActivity[];
}

function getInitialPersistedState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (parsed && Array.isArray(parsed.businesses) && parsed.businesses.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to seed data
  }
  return {
    businesses: SEED_BUSINESSES,
    products: SEED_PRODUCTS,
    tables: SEED_TABLES,
    employees: SEED_EMPLOYEES,
    bills: SEED_BILLS,
    suppliers: SEED_SUPPLIERS,
    purchases: SEED_PURCHASES,
    expenses: SEED_EXPENSES,
    creditCustomers: SEED_CREDIT_CUSTOMERS,
    reconciliations: SEED_RECONCILIATIONS,
    shifts: SEED_SHIFTS,
    customisationRequests: SEED_CUSTOMISATION_REQUESTS,
    supportTickets: SEED_SUPPORT_TICKETS,
    activities: SEED_ACTIVITIES,
  };
}

interface RegisterBusinessInput {
  name: string;
  type: BusinessType;
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  city: string;
  address: string;
  gstin: string;
  exciseLicense: string;
  planId: SubscriptionPlanId;
  enabledModules: ModuleKey[];
}

interface CheckoutBillInput {
  businessId: string;
  staffId: string;
  staffName: string;
  items: CartItem[];
  discountPercent: number;
  paymentMethod: PaymentMethod;
  splitDetail?: SplitPaymentDetail;
  tableId?: string;
  tableName?: string;
  customerId?: string;
  customerName?: string;
  billingSource: 'barcode' | 'counter' | 'table';
}

interface AppContextValue {
  // Navigation & UI Preferences
  portal: PortalType;
  setPortal: (p: PortalType) => void;
  activeBusinessId: string;
  setActiveBusinessId: (id: string) => void;
  activeBusiness: Business;
  activeStaffId: string;
  setActiveStaffId: (id: string) => void;
  activeStaff: Employee | undefined;
  language: Language;
  setLanguage: (l: Language) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  toasts: ToastMessage[];
  notify: (message: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;

  // Data Collections
  businesses: Business[];
  products: Product[];
  tables: BarTable[];
  employees: Employee[];
  bills: Bill[];
  suppliers: Supplier[];
  purchases: PurchaseOrder[];
  expenses: Expense[];
  creditCustomers: CreditCustomer[];
  reconciliations: StockReconciliationEntry[];
  shifts: ShiftSession[];
  customisationRequests: CustomisationRequest[];
  supportTickets: SupportTicket[];
  activities: PlatformActivity[];

  // Admin Actions
  registerBusiness: (input: RegisterBusinessInput) => Business;
  updateBusiness: (id: string, patch: Partial<Business>) => void;
  toggleBusinessStatus: (id: string) => void;
  updateBusinessModules: (id: string, modules: ModuleKey[]) => void;
  updateCustomisationRequest: (id: string, patch: Partial<CustomisationRequest>) => void;
  addCustomisationRequest: (req: Omit<CustomisationRequest, 'id' | 'requestedAt' | 'status'>) => void;
  replySupportTicket: (ticketId: string, text: string, sender: 'admin' | 'customer', author: string) => void;
  updateSupportTicketStatus: (ticketId: string, status: SupportTicket['status']) => void;
  createSupportTicket: (ticket: Omit<SupportTicket, 'id' | 'ticketNo' | 'createdAt' | 'status'>) => void;

  // Owner & Inventory Actions
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  adjustStock: (productId: string, deltaQty: number, reason: string) => void;
  addPurchaseOrder: (po: Omit<PurchaseOrder, 'id'>) => void;
  addSupplier: (supplier: Omit<Supplier, 'id'>) => void;
  updateSupplier: (id: string, patch: Partial<Supplier>) => void;
  addEmployee: (emp: Omit<Employee, 'id'>) => void;
  updateEmployee: (id: string, patch: Partial<Employee>) => void;
  addExpense: (exp: Omit<Expense, 'id'>) => void;
  addCreditCustomer: (cust: Omit<CreditCustomer, 'id'>) => void;
  settleCustomerCredit: (customerId: string, amount: number) => void;
  addReconciliation: (entry: Omit<StockReconciliationEntry, 'id'>) => void;
  addBarTable: (table: Omit<BarTable, 'id' | 'status' | 'currentCart' | 'kotsSent'>) => void;

  // Staff POS Actions
  updateTableCart: (tableId: string, cart: CartItem[], captainName?: string) => void;
  toggleTableReserved: (tableId: string) => void;
  sendTableKot: (tableId: string) => KotTicket | null;
  transferTableOrder: (fromTableId: string, toTableId: string) => boolean;
  completeBill: (input: CheckoutBillInput) => Bill;
  cancelOrReturnBill: (billId: string, action: 'cancelled' | 'returned', reason: string, byName: string) => void;
  openShift: (businessId: string, staffId: string, staffName: string, openingCash: number) => void;
  closeShift: (shiftId: string, closingCash: number) => void;
  addCashDrawerDrop: (shiftId: string, type: 'in' | 'out', amount: number, reason: string) => void;

  // Demo Utilities
  resetAllDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => getInitialPersistedState());
  const [portal, setPortal] = useState<PortalType>('entry');
  const [activeBusinessId, setActiveBusinessId] = useState<string>(() => state.businesses[0]?.id || 'biz-royal-bar');
  const [activeStaffId, setActiveStaffId] = useState<string>('emp-bar-1');
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('quickbill_lang');
    return saved === 'kn' ? 'kn' : 'en';
  });
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('quickbill_theme');
    return saved === 'dark' ? 'dark' : 'light';
  });
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    localStorage.setItem('quickbill_lang', language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem('quickbill_theme', theme);
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Keep activeStaffId synced when switching businesses
  useEffect(() => {
    const bizStaff = state.employees.filter((e) => e.businessId === activeBusinessId && e.status === 'active');
    if (bizStaff.length > 0 && !bizStaff.some((e) => e.id === activeStaffId)) {
      setActiveStaffId(bizStaff[0].id);
    }
  }, [activeBusinessId, state.employees, activeStaffId]);

  const activeBusiness =
    state.businesses.find((b) => b.id === activeBusinessId) || state.businesses[0];

  const activeStaff =
    state.employees.find((e) => e.id === activeStaffId && e.businessId === activeBusiness.id) ||
    state.employees.find((e) => e.businessId === activeBusiness.id);

  const notify = (message: string, type: ToastMessage['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  const pushActivity = (
    activities: PlatformActivity[],
    actor: string,
    action: string,
    target: string,
    category: PlatformActivity['category']
  ): PlatformActivity[] => [
    {
      id: `act-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor,
      action,
      target,
      category,
    },
    ...activities.slice(0, 29),
  ];

  const registerBusiness = (input: RegisterBusinessInput): Business => {
    const plan = SUBSCRIPTION_PLANS.find((p) => p.id === input.planId) || SUBSCRIPTION_PLANS[1];
    const id = `biz-${Date.now()}`;
    const codePrefix = input.type === 'bar' ? 'QB-BAR' : 'QB-LIQ';
    const code = `${codePrefix}-${Math.floor(300 + Math.random() * 600)}`;
    const today = new Date().toISOString().slice(0, 10);
    const renewal = new Date();
    renewal.setMonth(renewal.getMonth() + 1);

    const newBiz: Business = {
      id,
      code,
      name: input.name.trim(),
      type: input.type,
      status: 'active',
      ownerName: input.ownerName.trim(),
      ownerEmail: input.ownerEmail.trim(),
      ownerPhone: input.ownerPhone.trim(),
      city: input.city.trim() || 'Bengaluru',
      address: input.address.trim(),
      gstin: input.gstin.trim() || '29AAABQ1234F1Z5',
      exciseLicense: input.exciseLicense.trim() || (input.type === 'bar' ? 'CL-9/BLR/2026/NEW' : 'CL-2/BLR/2026/NEW'),
      planId: input.planId,
      monthlyFee: plan.monthlyPrice,
      renewalDate: renewal.toISOString().slice(0, 10),
      registeredAt: today,
      enabledModules: input.enabledModules.length > 0 ? input.enabledModules : [...DEFAULT_MODULES_BY_TYPE[input.type]],
      taxRate: input.type === 'bar' ? 5 : 0,
      receiptFooter: `Thank you for visiting ${input.name.trim()}!`,
    };

    // Provision starter products, employee, and tables so the owner/staff portals are immediately demoable
    const starterProducts: Product[] =
      input.type === 'bar'
        ? [
            {
              id: `prod-${id}-1`,
              businessId: id,
              name: 'Black Dog Centenary Scotch',
              brand: 'Black Dog',
              sku: `${code}-WH01`,
              category: 'Scotch Whisky',
              itemKind: 'liquor',
              bottleSizeMl: 750,
              price: 260,
              costPrice: 1480,
              mrp: 3600,
              taxPercent: 5,
              stockQty: 12,
              openStockMl: 750,
              reorderLevel: 4,
              pegOptions: [
                { sizeMl: 30, label: '30ml Peg', price: 260 },
                { sizeMl: 60, label: '60ml Large', price: 490 },
                { sizeMl: 90, label: '90ml Triple', price: 720 },
                { sizeMl: 750, label: 'Full Bottle', price: 5200 },
              ],
              active: true,
            },
            {
              id: `prod-${id}-2`,
              businessId: id,
              name: 'Kingfisher Ultra Pint (330ml)',
              brand: 'Kingfisher',
              sku: `${code}-BR02`,
              category: 'Beer',
              itemKind: 'beer',
              bottleSizeMl: 330,
              price: 245,
              costPrice: 118,
              mrp: 245,
              taxPercent: 5,
              stockQty: 48,
              reorderLevel: 12,
              active: true,
            },
            {
              id: `prod-${id}-3`,
              businessId: id,
              name: 'Tandoori Chicken Starter',
              brand: 'Kitchen',
              sku: `${code}-FD03`,
              category: 'Starters',
              itemKind: 'food',
              price: 380,
              costPrice: 140,
              mrp: 380,
              taxPercent: 5,
              stockQty: 30,
              reorderLevel: 8,
              active: true,
            },
          ]
        : [
            {
              id: `prod-${id}-1`,
              businessId: id,
              name: 'Johnnie Walker Red Label 750ml',
              brand: 'Johnnie Walker',
              sku: `${code}-JW750`,
              barcode: '8901234001015',
              category: 'Scotch Whisky',
              itemKind: 'liquor',
              bottleSizeMl: 750,
              price: 2290,
              costPrice: 1960,
              mrp: 2290,
              taxPercent: 0,
              stockQty: 20,
              reorderLevel: 6,
              active: true,
            },
            {
              id: `prod-${id}-2`,
              businessId: id,
              name: 'Royal Challenge Whisky 750ml',
              brand: 'Royal Challenge',
              sku: `${code}-RC750`,
              barcode: '8901234001039',
              category: 'IMFL Whisky',
              itemKind: 'liquor',
              bottleSizeMl: 750,
              price: 940,
              costPrice: 790,
              mrp: 940,
              taxPercent: 0,
              stockQty: 36,
              reorderLevel: 12,
              active: true,
            },
            {
              id: `prod-${id}-3`,
              businessId: id,
              name: 'Kingfisher Strong Beer 650ml',
              brand: 'Kingfisher',
              sku: `${code}-KF650`,
              barcode: '8901234001091',
              category: 'Beer',
              itemKind: 'beer',
              bottleSizeMl: 650,
              price: 215,
              costPrice: 182,
              mrp: 215,
              taxPercent: 0,
              stockQty: 60,
              reorderLevel: 24,
              active: true,
            },
          ];

    const starterTables: BarTable[] =
      input.type === 'bar'
        ? [
            { id: `tbl-${id}-1`, businessId: id, name: 'T1', section: 'Main Hall', seats: 4, status: 'available', currentCart: [], kotsSent: [] },
            { id: `tbl-${id}-2`, businessId: id, name: 'T2', section: 'Main Hall', seats: 4, status: 'available', currentCart: [], kotsSent: [] },
            { id: `tbl-${id}-3`, businessId: id, name: 'L1', section: 'AC Lounge', seats: 6, status: 'available', currentCart: [], kotsSent: [] },
            { id: `tbl-${id}-4`, businessId: id, name: 'R1', section: 'Rooftop', seats: 6, status: 'available', currentCart: [], kotsSent: [] },
          ]
        : [];

    const starterEmp: Employee = {
      id: `emp-${id}-1`,
      businessId: id,
      name: `${input.ownerName.split(' ')[0]} Cashier`,
      role: 'Senior Cashier',
      phone: input.ownerPhone || '+91 98450 00000',
      pin: '1234',
      status: 'active',
      maxDiscountPercent: 10,
      canCancelBill: true,
      canAllowCredit: input.type === 'liquor_shop',
      shiftPreference: 'Evening',
      monthlySalary: 22000,
    };

    const starterShift: ShiftSession = {
      id: `shift-${id}-1`,
      businessId: id,
      staffId: starterEmp.id,
      staffName: starterEmp.name,
      startedAt: new Date().toISOString(),
      status: 'open',
      openingCash: 10000,
      expectedCash: 10000,
      cashDrops: [],
      totalBills: 0,
      cashSales: 0,
      upiSales: 0,
      cardSales: 0,
      creditSales: 0,
    };

    setState((prev) => ({
      ...prev,
      businesses: [newBiz, ...prev.businesses],
      products: [...starterProducts, ...prev.products],
      tables: [...starterTables, ...prev.tables],
      employees: [starterEmp, ...prev.employees],
      shifts: [starterShift, ...prev.shifts],
      activities: pushActivity(
        prev.activities,
        'Platform Admin',
        `Registered new ${input.type === 'bar' ? 'Bar / Pub' : 'Liquor Shop'}`,
        newBiz.name,
        'registration'
      ),
    }));

    notify(`${newBiz.name} registered with ${newBiz.enabledModules.length} modules enabled.`);
    return newBiz;
  };

  const updateBusiness = (id: string, patch: Partial<Business>) => {
    setState((prev) => ({
      ...prev,
      businesses: prev.businesses.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }));
  };

  const toggleBusinessStatus = (id: string) => {
    setState((prev) => {
      const target = prev.businesses.find((b) => b.id === id);
      if (!target) return prev;
      const nextStatus = target.status === 'active' ? 'inactive' : 'active';
      return {
        ...prev,
        businesses: prev.businesses.map((b) => (b.id === id ? { ...b, status: nextStatus } : b)),
        activities: pushActivity(
          prev.activities,
          'Platform Admin',
          `${nextStatus === 'active' ? 'Activated' : 'Deactivated'} business account`,
          target.name,
          'subscription'
        ),
      };
    });
    notify('Business account status updated.');
  };

  const updateBusinessModules = (id: string, modules: ModuleKey[]) => {
    const ensured = modules.includes('billing') ? modules : (['billing', ...modules] as ModuleKey[]);
    setState((prev) => {
      const target = prev.businesses.find((b) => b.id === id);
      return {
        ...prev,
        businesses: prev.businesses.map((b) => (b.id === id ? { ...b, enabledModules: ensured } : b)),
        activities: pushActivity(
          prev.activities,
          'Platform Admin',
          `Configured ${ensured.length} modules for`,
          target?.name || id,
          'module'
        ),
      };
    });
    notify('Module configuration saved and synced to business portals.');
  };

  const updateCustomisationRequest = (id: string, patch: Partial<CustomisationRequest>) => {
    setState((prev) => {
      const req = prev.customisationRequests.find((r) => r.id === id);
      return {
        ...prev,
        customisationRequests: prev.customisationRequests.map((r) => (r.id === id ? { ...r, ...patch } : r)),
        activities: pushActivity(
          prev.activities,
          'Platform Admin',
          `Updated customisation request (${patch.status || 'notes'})`,
          req?.title || id,
          'customisation'
        ),
      };
    });
    notify('Customisation request updated.');
  };

  const addCustomisationRequest = (req: Omit<CustomisationRequest, 'id' | 'requestedAt' | 'status'>) => {
    const newReq: CustomisationRequest = {
      ...req,
      id: `cr-${Date.now()}`,
      requestedAt: new Date().toISOString().slice(0, 10),
      status: 'pending',
    };
    setState((prev) => ({
      ...prev,
      customisationRequests: [newReq, ...prev.customisationRequests],
      activities: pushActivity(prev.activities, req.businessName, 'Submitted customisation request', req.title, 'customisation'),
    }));
    notify('Customisation request submitted to QuickBill team.');
  };

  const replySupportTicket = (ticketId: string, text: string, sender: 'admin' | 'customer', author: string) => {
    setState((prev) => ({
      ...prev,
      supportTickets: prev.supportTickets.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              status: t.status === 'open' && sender === 'admin' ? 'in_progress' : t.status,
              messages: [
                ...t.messages,
                {
                  id: `msg-${Date.now()}`,
                  sender,
                  author,
                  text,
                  timestamp: new Date().toISOString(),
                },
              ],
            }
          : t
      ),
    }));
    notify('Reply sent.');
  };

  const updateSupportTicketStatus = (ticketId: string, status: SupportTicket['status']) => {
    setState((prev) => ({
      ...prev,
      supportTickets: prev.supportTickets.map((t) => (t.id === ticketId ? { ...t, status } : t)),
    }));
    notify(`Ticket marked as ${status.replace('_', ' ')}.`);
  };

  const createSupportTicket = (ticket: Omit<SupportTicket, 'id' | 'ticketNo' | 'createdAt' | 'status'>) => {
    const created: SupportTicket = {
      ...ticket,
      id: `tkt-${Date.now()}`,
      ticketNo: `QB-SUP-${Math.floor(410 + Math.random() * 500)}`,
      createdAt: new Date().toISOString(),
      status: 'open',
    };
    setState((prev) => ({
      ...prev,
      supportTickets: [created, ...prev.supportTickets],
      activities: pushActivity(prev.activities, ticket.businessName, 'Opened support ticket', created.subject, 'support'),
    }));
    notify(`Support ticket ${created.ticketNo} created.`);
  };

  const addProduct = (product: Omit<Product, 'id'>) => {
    const newProd: Product = { ...product, id: `prod-${Date.now()}` };
    setState((prev) => ({ ...prev, products: [newProd, ...prev.products] }));
    notify(`${newProd.name} added to catalogue.`);
  };

  const updateProduct = (id: string, patch: Partial<Product>) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
    notify('Product updated.');
  };

  const deleteProduct = (id: string) => {
    setState((prev) => ({ ...prev, products: prev.products.filter((p) => p.id !== id) }));
    notify('Product removed from catalogue.', 'info');
  };

  const adjustStock = (productId: string, deltaQty: number, reason: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId ? { ...p, stockQty: Math.max(0, p.stockQty + deltaQty) } : p
      ),
    }));
    notify(`Stock adjusted (${deltaQty > 0 ? `+${deltaQty}` : deltaQty}) — ${reason}.`);
  };

  const addPurchaseOrder = (po: Omit<PurchaseOrder, 'id'>) => {
    const created: PurchaseOrder = { ...po, id: `po-${Date.now()}` };
    setState((prev) => {
      const updatedProducts = prev.products.map((prod) => {
        const matched = po.items.find((i) => i.productId === prod.id);
        if (!matched) return prod;
        return { ...prod, stockQty: prod.stockQty + matched.qty, costPrice: matched.unitCost };
      });
      return {
        ...prev,
        purchases: [created, ...prev.purchases],
        products: updatedProducts,
      };
    });
    notify(`Purchase ${created.invoiceNumber} recorded and stock updated.`);
  };

  const addSupplier = (supplier: Omit<Supplier, 'id'>) => {
    const created: Supplier = { ...supplier, id: `sup-${Date.now()}` };
    setState((prev) => ({ ...prev, suppliers: [created, ...prev.suppliers] }));
    notify(`Supplier ${created.name} added.`);
  };

  const updateSupplier = (id: string, patch: Partial<Supplier>) => {
    setState((prev) => ({
      ...prev,
      suppliers: prev.suppliers.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
    notify('Supplier details updated.');
  };

  const addEmployee = (emp: Omit<Employee, 'id'>) => {
    const created: Employee = { ...emp, id: `emp-${Date.now()}` };
    setState((prev) => ({ ...prev, employees: [...prev.employees, created] }));
    notify(`Employee ${created.name} added.`);
  };

  const updateEmployee = (id: string, patch: Partial<Employee>) => {
    setState((prev) => ({
      ...prev,
      employees: prev.employees.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    }));
    notify('Employee permissions updated.');
  };

  const addExpense = (exp: Omit<Expense, 'id'>) => {
    const created: Expense = { ...exp, id: `exp-${Date.now()}` };
    setState((prev) => ({ ...prev, expenses: [created, ...prev.expenses] }));
    notify('Expense recorded.');
  };

  const addCreditCustomer = (cust: Omit<CreditCustomer, 'id'>) => {
    const created: CreditCustomer = { ...cust, id: `cred-${Date.now()}` };
    setState((prev) => ({ ...prev, creditCustomers: [created, ...prev.creditCustomers] }));
    notify(`Credit account created for ${created.name}.`);
  };

  const settleCustomerCredit = (customerId: string, amount: number) => {
    setState((prev) => ({
      ...prev,
      creditCustomers: prev.creditCustomers.map((c) =>
        c.id === customerId
          ? {
              ...c,
              currentBalance: Math.max(0, c.currentBalance - amount),
              lastPaymentDate: new Date().toISOString().slice(0, 10),
            }
          : c
      ),
    }));
    notify(`Payment of ₹${amount.toLocaleString('en-IN')} credited to customer account.`);
  };

  const addReconciliation = (entry: Omit<StockReconciliationEntry, 'id'>) => {
    const created: StockReconciliationEntry = { ...entry, id: `rec-${Date.now()}` };
    setState((prev) => ({
      ...prev,
      reconciliations: [created, ...prev.reconciliations],
      products: prev.products.map((p) =>
        p.id === entry.productId && entry.unitLabel === 'Bottles' ? { ...p, stockQty: entry.physicalQty } : p
      ),
    }));
    notify('Stock reconciliation entry saved.');
  };

  const addBarTable = (table: Omit<BarTable, 'id' | 'status' | 'currentCart' | 'kotsSent'>) => {
    const created: BarTable = {
      ...table,
      id: `tbl-${Date.now()}`,
      status: 'available',
      currentCart: [],
      kotsSent: [],
    };
    setState((prev) => ({ ...prev, tables: [...prev.tables, created] }));
    notify(`Table ${created.name} added to ${created.section}.`);
  };

  // Staff POS Actions
  const updateTableCart = (tableId: string, cart: CartItem[], captainName?: string) => {
    setState((prev) => ({
      ...prev,
      tables: prev.tables.map((t) =>
        t.id === tableId
          ? {
              ...t,
              currentCart: cart,
              status: cart.length > 0 ? 'occupied' : 'available',
              openedAt: cart.length > 0 ? t.openedAt || new Date().toISOString() : undefined,
              captainName: cart.length > 0 ? captainName || t.captainName || 'Floor Staff' : undefined,
              reservedFor: cart.length > 0 ? undefined : t.reservedFor,
            }
          : t
      ),
    }));
  };

  const toggleTableReserved = (tableId: string) => {
    const tbl = state.tables.find((t) => t.id === tableId);
    if (!tbl || tbl.currentCart.length > 0) return;
    const nextStatus = tbl.status === 'reserved' ? 'available' : 'reserved';
    setState((prev) => ({
      ...prev,
      tables: prev.tables.map((t) =>
        t.id === tableId
          ? {
              ...t,
              status: nextStatus,
              reservedFor: nextStatus === 'reserved' ? 'Reserved' : undefined,
            }
          : t
      ),
    }));
    notify(
      nextStatus === 'reserved'
        ? `Table ${tbl.name} marked as Reserved.`
        : `Table ${tbl.name} released to Available.`,
      'info'
    );
  };

  const sendTableKot = (tableId: string): KotTicket | null => {
    const tbl = state.tables.find((t) => t.id === tableId);
    if (!tbl || tbl.currentCart.length === 0) return null;
    const kot: KotTicket = {
      id: `kot-${Date.now()}`,
      kotNumber: `KOT-${Math.floor(410 + Math.random() * 580)}`,
      tableId: tbl.id,
      tableName: tbl.name,
      createdAt: new Date().toISOString(),
      status: 'sent',
      items: tbl.currentCart.map((i) => ({
        name: i.name,
        variant: i.variantLabel,
        qty: i.qty,
        station: i.itemKind === 'food' ? 'Kitchen' : 'Bar Counter',
      })),
    };
    setState((prev) => ({
      ...prev,
      tables: prev.tables.map((t) => (t.id === tableId ? { ...t, kotsSent: [kot, ...t.kotsSent] } : t)),
    }));
    notify(`${kot.kotNumber} dispatched for Table ${tbl.name}.`);
    return kot;
  };

  const transferTableOrder = (fromTableId: string, toTableId: string): boolean => {
    const fromTbl = state.tables.find((t) => t.id === fromTableId);
    const toTbl = state.tables.find((t) => t.id === toTableId);
    if (!fromTbl || !toTbl || fromTbl.id === toTbl.id || fromTbl.currentCart.length === 0) return false;

    setState((prev) => ({
      ...prev,
      tables: prev.tables.map((t) => {
        if (t.id === fromTableId) {
          return { ...t, status: 'available', currentCart: [], kotsSent: [], openedAt: undefined };
        }
        if (t.id === toTableId) {
          return {
            ...t,
            status: 'occupied',
            openedAt: t.openedAt || fromTbl.openedAt || new Date().toISOString(),
            captainName: fromTbl.captainName,
            currentCart: [...t.currentCart, ...fromTbl.currentCart],
            kotsSent: [...fromTbl.kotsSent, ...t.kotsSent],
          };
        }
        return t;
      }),
    }));
    notify(`Order transferred from ${fromTbl.name} to ${toTbl.name}.`);
    return true;
  };

  const completeBill = (input: CheckoutBillInput): Bill => {
    const subtotal = input.items.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);
    const discountAmount = Math.round((subtotal * input.discountPercent) / 100);
    const taxable = Math.max(0, subtotal - discountAmount);
    const taxAmount = Math.round(
      input.items.reduce((sum, i) => {
        const lineSub = i.unitPrice * i.qty;
        const discountedLine = lineSub * (1 - input.discountPercent / 100);
        return sum + (discountedLine * i.taxPercent) / 100;
      }, 0)
    );
    const totalAmount = taxable + taxAmount;

    const biz = state.businesses.find((b) => b.id === input.businessId);
    const prefix = biz ? biz.name.slice(0, 2).toUpperCase() : 'QB';
    const seq = state.bills.filter((b) => b.businessId === input.businessId).length + 1045;
    const openShiftSession = state.shifts.find((s) => s.businessId === input.businessId && s.status === 'open');

    const newBill: Bill = {
      id: `bill-${Date.now()}`,
      billNumber: `${prefix}-2026-${seq}`,
      businessId: input.businessId,
      createdAt: new Date().toISOString(),
      staffId: input.staffId,
      staffName: input.staffName,
      shiftId: openShiftSession?.id,
      tableName: input.tableName,
      customerId: input.customerId,
      customerName: input.customerName,
      items: input.items,
      subtotal,
      discountPercent: input.discountPercent,
      discountAmount,
      taxAmount,
      totalAmount,
      paymentMethod: input.paymentMethod,
      splitDetail: input.splitDetail,
      billingSource: input.billingSource,
      status: 'completed',
    };

    setState((prev) => {
      // Deduct inventory (handle ml pegs for bar vs bottles for liquor shop)
      const updatedProducts = prev.products.map((prod) => {
        const matchingItems = input.items.filter((i) => i.productId === prod.id);
        if (matchingItems.length === 0) return prod;
        let nextQty = prod.stockQty;
        let nextOpenMl = prod.openStockMl ?? (prod.bottleSizeMl || 750);

        for (const item of matchingItems) {
          if (item.pegMl && prod.bottleSizeMl && item.pegMl < prod.bottleSizeMl) {
            const totalMlUsed = item.pegMl * item.qty;
            if (nextOpenMl >= totalMlUsed) {
              nextOpenMl -= totalMlUsed;
            } else {
              const deficit = totalMlUsed - nextOpenMl;
              const bottlesOpened = Math.ceil(deficit / prod.bottleSizeMl);
              nextQty = Math.max(0, nextQty - bottlesOpened);
              nextOpenMl = bottlesOpened * prod.bottleSizeMl - deficit;
            }
          } else {
            nextQty = Math.max(0, nextQty - item.qty);
          }
        }
        return { ...prod, stockQty: nextQty, openStockMl: prod.pegOptions ? nextOpenMl : prod.openStockMl };
      });

      // Clear table if bar table checkout
      const updatedTables = input.tableId
        ? prev.tables.map((t) =>
            t.id === input.tableId
              ? { ...t, status: 'available' as const, currentCart: [], kotsSent: [], openedAt: undefined }
              : t
          )
        : prev.tables;

      // Update customer credit balance if credit sale
      const updatedCredits =
        input.paymentMethod === 'credit' && input.customerId
          ? prev.creditCustomers.map((c) =>
              c.id === input.customerId ? { ...c, currentBalance: c.currentBalance + totalAmount } : c
            )
          : prev.creditCustomers;

      // Update active shift totals
      const cashDelta =
        input.paymentMethod === 'cash'
          ? totalAmount
          : input.paymentMethod === 'split'
          ? input.splitDetail?.cash || 0
          : 0;
      const upiDelta =
        input.paymentMethod === 'upi'
          ? totalAmount
          : input.paymentMethod === 'split'
          ? input.splitDetail?.upi || 0
          : 0;
      const cardDelta =
        input.paymentMethod === 'card'
          ? totalAmount
          : input.paymentMethod === 'split'
          ? input.splitDetail?.card || 0
          : 0;
      const creditDelta = input.paymentMethod === 'credit' ? totalAmount : 0;

      const updatedShifts = openShiftSession
        ? prev.shifts.map((s) =>
            s.id === openShiftSession.id
              ? {
                  ...s,
                  totalBills: s.totalBills + 1,
                  cashSales: s.cashSales + cashDelta,
                  upiSales: s.upiSales + upiDelta,
                  cardSales: s.cardSales + cardDelta,
                  creditSales: s.creditSales + creditDelta,
                  expectedCash: s.expectedCash + cashDelta,
                }
              : s
          )
        : prev.shifts;

      return {
        ...prev,
        bills: [newBill, ...prev.bills],
        products: updatedProducts,
        tables: updatedTables,
        creditCustomers: updatedCredits,
        shifts: updatedShifts,
      };
    });

    notify(`Bill ${newBill.billNumber} generated (₹${totalAmount.toLocaleString('en-IN')}).`);
    return newBill;
  };

  const cancelOrReturnBill = (billId: string, action: 'cancelled' | 'returned', reason: string, byName: string) => {
    setState((prev) => {
      const target = prev.bills.find((b) => b.id === billId);
      if (!target || target.status !== 'completed') return prev;
      // Restore non-peg stock on return/cancel
      const updatedProducts = prev.products.map((prod) => {
        const matched = target.items.filter((i) => i.productId === prod.id);
        if (matched.length === 0) return prod;
        const restoreQty = matched.reduce((s, i) => s + (i.pegMl && i.pegMl < 750 ? 0 : i.qty), 0);
        return { ...prod, stockQty: prod.stockQty + restoreQty };
      });
      return {
        ...prev,
        products: updatedProducts,
        bills: prev.bills.map((b) =>
          b.id === billId
            ? {
                ...b,
                status: action,
                cancellationReason: reason,
                cancelledBy: byName,
                cancelledAt: new Date().toISOString(),
              }
            : b
        ),
      };
    });
    notify(`Bill marked as ${action}. Audit trail recorded.`);
  };

  const openShift = (businessId: string, staffId: string, staffName: string, openingCash: number) => {
    const newShift: ShiftSession = {
      id: `shift-${Date.now()}`,
      businessId,
      staffId,
      staffName,
      startedAt: new Date().toISOString(),
      status: 'open',
      openingCash,
      expectedCash: openingCash,
      cashDrops: [],
      totalBills: 0,
      cashSales: 0,
      upiSales: 0,
      cardSales: 0,
      creditSales: 0,
    };
    setState((prev) => ({ ...prev, shifts: [newShift, ...prev.shifts] }));
    notify(`Shift opened with ₹${openingCash.toLocaleString('en-IN')} cash float.`);
  };

  const closeShift = (shiftId: string, closingCash: number) => {
    setState((prev) => ({
      ...prev,
      shifts: prev.shifts.map((s) =>
        s.id === shiftId
          ? { ...s, status: 'closed', closingCash, endedAt: new Date().toISOString() }
          : s
      ),
    }));
    notify('Shift closed and cash drawer reconciled.');
  };

  const addCashDrawerDrop = (shiftId: string, type: 'in' | 'out', amount: number, reason: string) => {
    setState((prev) => ({
      ...prev,
      shifts: prev.shifts.map((s) =>
        s.id === shiftId
          ? {
              ...s,
              expectedCash: type === 'in' ? s.expectedCash + amount : Math.max(0, s.expectedCash - amount),
              cashDrops: [
                { id: `cd-${Date.now()}`, time: new Date().toISOString(), type, amount, reason },
                ...s.cashDrops,
              ],
            }
          : s
      ),
    }));
    notify(`Cash ${type === 'in' ? 'added to' : 'paid out from'} drawer.`);
  };

  const resetAllDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      businesses: SEED_BUSINESSES,
      products: SEED_PRODUCTS,
      tables: SEED_TABLES,
      employees: SEED_EMPLOYEES,
      bills: SEED_BILLS,
      suppliers: SEED_SUPPLIERS,
      purchases: SEED_PURCHASES,
      expenses: SEED_EXPENSES,
      creditCustomers: SEED_CREDIT_CUSTOMERS,
      reconciliations: SEED_RECONCILIATIONS,
      shifts: SEED_SHIFTS,
      customisationRequests: SEED_CUSTOMISATION_REQUESTS,
      supportTickets: SEED_SUPPORT_TICKETS,
      activities: SEED_ACTIVITIES,
    });
    setActiveBusinessId(SEED_BUSINESSES[0].id);
    notify('Demo data reset to initial state.', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        portal,
        setPortal,
        activeBusinessId,
        setActiveBusinessId,
        activeBusiness,
        activeStaffId,
        setActiveStaffId,
        activeStaff,
        language,
        setLanguage,
        theme,
        toggleTheme,
        toasts,
        notify,
        dismissToast,
        ...state,
        registerBusiness,
        updateBusiness,
        toggleBusinessStatus,
        updateBusinessModules,
        updateCustomisationRequest,
        addCustomisationRequest,
        replySupportTicket,
        updateSupportTicketStatus,
        createSupportTicket,
        addProduct,
        updateProduct,
        deleteProduct,
        adjustStock,
        addPurchaseOrder,
        addSupplier,
        updateSupplier,
        addEmployee,
        updateEmployee,
        addExpense,
        addCreditCustomer,
        settleCustomerCredit,
        addReconciliation,
        addBarTable,
        updateTableCart,
        toggleTableReserved,
        sendTableKot,
        transferTableOrder,
        completeBill,
        cancelOrReturnBill,
        openShift,
        closeShift,
        addCashDrawerDrop,
        resetAllDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
