import React, { useState } from 'react';
import {
  Clock,
  ReceiptText,
  RotateCcw,
  ShoppingCart,
  Vault,
} from 'lucide-react';
import { PortalShell, NavItem } from '../../components/common/PortalShell';
import { useApp } from '../../context/AppContext';
import { useTranslator } from '../../i18n/translations';
import { PosBillingPage } from './PosBillingPage';
import {
  CashDrawerPage,
  ShiftManagementPage,
  StaffBillHistoryPage,
} from './StaffOperationsPages';

export const StaffPortal: React.FC = () => {
  const {
    language,
    businesses,
    activeBusiness,
    setActiveBusinessId,
    employees,
    activeStaff,
    setActiveStaffId,
  } = useApp();
  const t = useTranslator(language);
  const [page, setPage] = useState('pos');

  const bizStaff = employees.filter((e) => e.businessId === activeBusiness.id && e.status === 'active');

  const navItems: NavItem[] = [
    { id: 'pos', label: t('posBilling'), icon: ShoppingCart },
    { id: 'history', label: t('billHistory'), icon: ReceiptText },
    { id: 'returns', label: t('returnsCancel'), icon: RotateCcw },
    { id: 'drawer', label: t('cashDrawer'), icon: Vault },
    { id: 'shift', label: t('shiftManagement'), icon: Clock },
  ];

  const storeAndCashierSelector = (
    <div className="space-y-2.5">
      <div>
        <label className="block text-[10px] font-medium text-[#958E98] mb-1">
          Counter Store
        </label>
        <select
          value={activeBusiness.id}
          onChange={(e) => setActiveBusinessId(e.target.value)}
          className="w-full px-2.5 py-1.5 text-xs font-medium rounded-md border border-white/[0.12] bg-[#1D1A22] text-[#F4F2F0] hover:border-white/[0.22] focus:outline-none focus:border-wine-400 truncate transition-colors"
        >
          {businesses.map((b) => (
            <option key={b.id} value={b.id} className="bg-[#18161C] text-white">
              {b.name} ({b.type === 'bar' ? 'Bar' : 'Liquor'})
            </option>
          ))}
        </select>
      </div>
      {bizStaff.length > 0 && (
        <div>
          <label className="block text-[10px] font-medium text-[#958E98] mb-1">
            Active Cashier
          </label>
          <select
            value={activeStaff?.id || ''}
            onChange={(e) => setActiveStaffId(e.target.value)}
            className="w-full px-2.5 py-1.5 text-xs font-medium rounded-md border border-white/[0.12] bg-[#1D1A22] text-[#F4F2F0] hover:border-white/[0.22] focus:outline-none focus:border-wine-400 truncate transition-colors"
          >
            {bizStaff.map((emp) => (
              <option key={emp.id} value={emp.id} className="bg-[#18161C] text-white">
                {emp.name} ({emp.role})
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );

  return (
    <PortalShell
      portalTitle={t('portalStaff')}
      contextSubtitle={`${activeBusiness.name} POS`}
      navItems={navItems}
      activePage={page}
      onSelectPage={setPage}
      userName={activeStaff?.name || 'Counter Cashier'}
      userRole={activeStaff?.role || 'Billing Staff'}
      businessSelector={storeAndCashierSelector}
      defaultCollapsed={page === 'pos'}
    >
      {page === 'pos' && <PosBillingPage />}
      {page === 'history' && <StaffBillHistoryPage />}
      {page === 'returns' && <StaffBillHistoryPage onlyReturnsMode />}
      {page === 'drawer' && <CashDrawerPage />}
      {page === 'shift' && <ShiftManagementPage />}
    </PortalShell>
  );
};
