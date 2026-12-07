import React, { useState } from 'react';
import {
  BarChart3,
  Building2,
  CreditCard,
  LayoutDashboard,
  Layers,
  LifeBuoy,
  PlusCircle,
  Settings,
  Sliders,
  Wrench,
} from 'lucide-react';
import { PortalShell, NavItem } from '../../components/common/PortalShell';
import { useApp } from '../../context/AppContext';
import { useTranslator } from '../../i18n/translations';
import { AdminDashboard } from './AdminDashboard';
import { BusinessDetailsPage, BusinessesList, RegisterBusinessPage } from './BusinessesPages';
import { BusinessConfigPage, ModuleManagementPage, SubscriptionsPage } from './ModulesAndPlansPages';
import {
  AdminSettingsPage,
  CustomerSupportPage,
  CustomisationRequestsPage,
  PlatformReportsPage,
} from './OperationsPages';

export const AdminPortal: React.FC = () => {
  const { language, customisationRequests, supportTickets, businesses } = useApp();
  const t = useTranslator(language);
  const [page, setPage] = useState<string>('dashboard');
  const [selectedBizId, setSelectedBizId] = useState<string>(businesses[0]?.id || '');

  const pendingReqCount = customisationRequests.filter((r) => r.status === 'pending').length;
  const openTicketCount = supportTickets.filter((tk) => tk.status !== 'resolved').length;

  const navItems: NavItem[] = [
    { id: 'dashboard', label: t('dashboard'), icon: LayoutDashboard, group: 'Platform' },
    { id: 'businesses', label: t('businesses'), icon: Building2, group: 'Platform', count: businesses.length },
    { id: 'register-business', label: t('registerBusiness'), icon: PlusCircle, group: 'Platform' },
    { id: 'business-config', label: t('businessConfig'), icon: Sliders, group: 'Configuration' },
    { id: 'module-management', label: t('moduleManagement'), icon: Layers, group: 'Configuration' },
    { id: 'subscriptions', label: t('subscriptions'), icon: CreditCard, group: 'Configuration' },
    {
      id: 'customisation-requests',
      label: t('customisationRequests'),
      icon: Wrench,
      group: 'Operations',
      count: pendingReqCount,
    },
    {
      id: 'support',
      label: t('customerSupport'),
      icon: LifeBuoy,
      group: 'Operations',
      count: openTicketCount,
    },
    { id: 'reports', label: t('platformReports'), icon: BarChart3, group: 'Operations' },
    { id: 'settings', label: t('adminSettings'), icon: Settings, group: 'Operations' },
  ];

  const handleNavigate = (targetPage: string, bizId?: string) => {
    if (bizId) setSelectedBizId(bizId);
    setPage(targetPage);
  };

  return (
    <PortalShell
      portalTitle={t('portalAdmin')}
      contextSubtitle="QuickBill HQ"
      navItems={navItems}
      activePage={page === 'business-details' ? 'businesses' : page}
      onSelectPage={(id) => setPage(id)}
      userName="Nuthan Kumar"
      userRole="Platform Super Admin"
    >
      {page === 'dashboard' && <AdminDashboard onNavigate={handleNavigate} />}
      {page === 'businesses' && <BusinessesList onNavigate={handleNavigate} />}
      {page === 'register-business' && (
        <RegisterBusinessPage
          onRegistered={(id) => handleNavigate('business-details', id)}
          onCancel={() => setPage('businesses')}
        />
      )}
      {page === 'business-details' && (
        <BusinessDetailsPage businessId={selectedBizId} onNavigate={handleNavigate} />
      )}
      {page === 'business-config' && <BusinessConfigPage initialBusinessId={selectedBizId} />}
      {page === 'module-management' && (
        <ModuleManagementPage onConfigure={(id) => handleNavigate('business-config', id)} />
      )}
      {page === 'subscriptions' && <SubscriptionsPage />}
      {page === 'customisation-requests' && <CustomisationRequestsPage />}
      {page === 'support' && <CustomerSupportPage />}
      {page === 'reports' && <PlatformReportsPage />}
      {page === 'settings' && <AdminSettingsPage />}
    </PortalShell>
  );
};
