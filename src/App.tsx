import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { PortalEntry } from './components/PortalEntry';
import { AdminPortal } from './portals/admin/AdminPortal';
import { OwnerPortal } from './portals/owner/OwnerPortal';
import { StaffPortal } from './portals/staff/StaffPortal';
import { ToastContainer } from './components/common/ToastContainer';

const QuickBillRouter: React.FC = () => {
  const { portal } = useApp();

  return (
    <>
      {portal === 'entry' && <PortalEntry />}
      {portal === 'admin' && <AdminPortal />}
      {portal === 'owner' && <OwnerPortal />}
      {portal === 'staff' && <StaffPortal />}
      <ToastContainer />
    </>
  );
};

export default function App() {
  return (
    <AppProvider>
      <QuickBillRouter />
    </AppProvider>
  );
}
