import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Boxes,
  ClipboardCheck,
  CreditCard,
  LayoutDashboard,
  Package,
  ReceiptText,
  Settings,
  ShoppingBag,
  TrendingUp,
  Truck,
  Users,
  Wallet,
  Wrench,
} from 'lucide-react';
import { PortalShell, NavItem } from '../../components/common/PortalShell';
import { useApp } from '../../context/AppContext';
import { useTranslator } from '../../i18n/translations';
import { OwnerDashboard } from './OwnerDashboard';
import { BillingHistoryPage, SalesOverviewPage } from './SalesAndBillsPages';
import { InventoryManagementPage, ProductManagementPage } from './ProductsInventoryPages';
import { PurchaseManagementPage, SupplierManagementPage } from './PurchasesSuppliersPages';
import {
  EmployeeManagementPage,
  ExpenseManagementPage,
  PaymentManagementPage,
} from './StaffFinancePages';
import {
  BusinessSettingsPage,
  OwnerCustomisationRequestsPage,
  OwnerReportsPage,
  StockReconciliationPage,
} from './ReconciliationReportsSettingsPages';

export const OwnerPortal: React.FC = () => {
  const { language, businesses, activeBusiness, setActiveBusinessId, products } = useApp();
  const t = useTranslator(language);
  const [page, setPage] = useState('dashboard');

  const mods = activeBusiness.enabledModules;
  const lowStockCount = products.filter(
    (p) => p.businessId === activeBusiness.id && p.stockQty <= p.reorderLevel
  ).length;

  const navItems: NavItem[] = [
    { id: 'dashboard', label: t('dashboard'), icon: LayoutDashboard, group: 'Overview' },
    { id: 'sales', label: t('salesOverview'), icon: TrendingUp, group: 'Overview' },
    { id: 'billing-history', label: t('billingHistory'), icon: ReceiptText, group: 'Overview' },
    { id: 'products', label: t('products'), icon: Package, group: 'Catalogue & Stock' },
    ...(mods.includes('inventory')
      ? [{ id: 'inventory', label: t('inventory'), icon: Boxes, group: 'Catalogue & Stock', count: lowStockCount }]
      : []),
    ...(mods.includes('purchases')
      ? [{ id: 'purchases', label: t('purchases'), icon: ShoppingBag, group: 'Catalogue & Stock' }]
      : []),
    ...(mods.includes('suppliers')
      ? [{ id: 'suppliers', label: t('suppliers'), icon: Truck, group: 'Catalogue & Stock' }]
      : []),
    ...(mods.includes('reconciliation')
      ? [{ id: 'reconciliation', label: t('reconciliation'), icon: ClipboardCheck, group: 'Catalogue & Stock' }]
      : []),
    ...(mods.includes('employees')
      ? [{ id: 'employees', label: t('employees'), icon: Users, group: 'Operations' }]
      : []),
    ...(mods.includes('expenses')
      ? [{ id: 'expenses', label: t('expenses'), icon: Wallet, group: 'Operations' }]
      : []),
    { id: 'payments', label: t('payments'), icon: CreditCard, group: 'Operations' },
    ...(mods.includes('reports')
      ? [{ id: 'reports', label: t('reports'), icon: BarChart3, group: 'Insights' }]
      : []),
    { id: 'settings', label: t('businessSettings'), icon: Settings, group: 'Account' },
    { id: 'customisation', label: t('customisationRequests'), icon: Wrench, group: 'Account' },
  ];

  // If admin disabled the currently viewed module, gracefully return to dashboard
  useEffect(() => {
    if (!navItems.some((n) => n.id === page)) {
      setPage('dashboard');
    }
  }, [activeBusiness.id, activeBusiness.enabledModules.length]);

  const businessSwitcher = (
    <div className="space-y-1.5">
      <label className="block text-[10px] font-medium text-[#958E98]">
        Active Store · {activeBusiness.type === 'bar' ? t('barType') : t('liquorShopType')}
      </label>
      <select
        value={activeBusiness.id}
        onChange={(e) => {
          setActiveBusinessId(e.target.value);
          setPage('dashboard');
        }}
        className="w-full px-2.5 py-2 text-xs font-medium rounded-md border border-white/[0.12] bg-[#1D1A22] text-[#F4F2F0] hover:border-white/[0.22] focus:outline-none focus:border-wine-400 truncate transition-colors"
      >
        {businesses.map((b) => (
          <option key={b.id} value={b.id} className="bg-[#18161C] text-white">
            {b.name} ({b.type === 'bar' ? 'Bar' : 'Liquor'})
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <PortalShell
      portalTitle={t('portalOwner')}
      contextSubtitle={activeBusiness.name}
      navItems={navItems}
      activePage={page}
      onSelectPage={setPage}
      userName={activeBusiness.ownerName}
      userRole={activeBusiness.type === 'bar' ? 'Bar Owner' : 'Liquor Shop Owner'}
      businessSelector={businessSwitcher}
    >
      {page === 'dashboard' && <OwnerDashboard onNavigate={setPage} />}
      {page === 'sales' && <SalesOverviewPage />}
      {page === 'billing-history' && <BillingHistoryPage />}
      {page === 'products' && <ProductManagementPage />}
      {page === 'inventory' && <InventoryManagementPage />}
      {page === 'purchases' && <PurchaseManagementPage />}
      {page === 'suppliers' && <SupplierManagementPage />}
      {page === 'reconciliation' && <StockReconciliationPage />}
      {page === 'employees' && <EmployeeManagementPage />}
      {page === 'expenses' && <ExpenseManagementPage />}
      {page === 'payments' && <PaymentManagementPage />}
      {page === 'reports' && <OwnerReportsPage />}
      {page === 'settings' && <BusinessSettingsPage />}
      {page === 'customisation' && <OwnerCustomisationRequestsPage />}
    </PortalShell>
  );
};
