import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Globe,
  Moon,
  ShieldCheck,
  ShoppingCart,
  Store,
  Sun,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTranslator } from '../i18n/translations';
import { formatINR } from '../utils/format';

type LoginTab = 'admin' | 'owner' | 'staff';

export const PortalEntry: React.FC = () => {
  const {
    businesses,
    employees,
    activeBusinessId,
    setActiveBusinessId,
    setActiveStaffId,
    setPortal,
    language,
    setLanguage,
    theme,
    toggleTheme,
    notify,
  } = useApp();
  const t = useTranslator(language);

  const [tab, setTab] = useState<LoginTab>('admin');
  const [adminEmail, setAdminEmail] = useState('admin@quickbillpos.in');
  const [adminPass, setAdminPass] = useState('quickbill-demo');

  const [selectedBizId, setSelectedBizId] = useState(activeBusinessId);
  const selectedBiz = businesses.find((b) => b.id === selectedBizId) || businesses[0];
  const bizStaff = employees.filter((e) => e.businessId === selectedBiz?.id && e.status === 'active');

  const [selectedStaffId, setSelectedStaffId] = useState(bizStaff[0]?.id || '');
  const [staffPin, setStaffPin] = useState(bizStaff[0]?.pin || '1234');

  useEffect(() => {
    const first = bizStaff[0];
    if (first && !bizStaff.some((s) => s.id === selectedStaffId)) {
      setSelectedStaffId(first.id);
      setStaffPin(first.pin);
    }
  }, [selectedBiz?.id]);

  const handleStaffSelect = (id: string) => {
    setSelectedStaffId(id);
    const emp = bizStaff.find((s) => s.id === id);
    if (emp) setStaffPin(emp.pin);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (tab === 'admin') {
      setPortal('admin');
      notify('Signed in to QuickBill Platform Admin Portal.');
      return;
    }
    if (tab === 'owner') {
      if (!selectedBiz) return;
      setActiveBusinessId(selectedBiz.id);
      setPortal('owner');
      notify(`Opened ${selectedBiz.name} Owner Portal.`);
      return;
    }
    if (tab === 'staff') {
      if (!selectedBiz) return;
      const emp = bizStaff.find((s) => s.id === selectedStaffId) || bizStaff[0];
      if (emp && staffPin.trim() !== emp.pin) {
        notify(`Invalid PIN for ${emp.name}. Demo PIN is ${emp.pin}.`, 'error');
        return;
      }
      setActiveBusinessId(selectedBiz.id);
      if (emp) setActiveStaffId(emp.id);
      setPortal('staff');
      notify(`POS Terminal ready for ${selectedBiz.name}.`);
    }
  };

  const quickLaunch = (target: 'admin' | 'owner' | 'staff', bizId?: string) => {
    if (bizId) setActiveBusinessId(bizId);
    setPortal(target);
  };

  const totalMrr = businesses
    .filter((b) => b.status === 'active')
    .reduce((s, b) => s + b.monthlyFee, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F4F2] dark:bg-[#0C0B0E] text-[#18161A] dark:text-[#F4F2F0]">
      {/* Strict 3-Zone Commercial Top Bar */}
      <header className="h-14 sm:h-[60px] border-b border-[#E6E3DE] dark:border-[#242129] bg-white dark:bg-[#141216]">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-base sm:text-lg font-bold tracking-tight font-display text-[#18161A] dark:text-white whitespace-nowrap shrink-0"
          >
            QuickBill
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5E5860] dark:text-[#ADA7B0]">
            <button
              type="button"
              onClick={() => setTab('admin')}
              className="hover:text-wine-700 dark:hover:text-[#F09BB2] transition-colors whitespace-nowrap shrink-0"
            >
              {t('portalAdmin')}
            </button>
            <button
              type="button"
              onClick={() => setTab('owner')}
              className="hover:text-wine-700 dark:hover:text-[#F09BB2] transition-colors whitespace-nowrap shrink-0"
            >
              {t('portalOwner')}
            </button>
            <button
              type="button"
              onClick={() => setTab('staff')}
              className="hover:text-wine-700 dark:hover:text-[#F09BB2] transition-colors whitespace-nowrap shrink-0"
            >
              {t('portalStaff')}
            </button>
          </nav>

          <button
            type="button"
            onClick={() => quickLaunch('admin')}
            className="px-4 py-2 text-xs font-semibold rounded-md bg-wine-700 hover:bg-wine-800 dark:bg-wine-600 dark:hover:bg-wine-500 text-white transition-colors whitespace-nowrap shrink-0"
          >
            Open Admin Console
          </button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10 lg:py-12 flex flex-col justify-center">
        {/* Compact Workspace Utility Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-4 mb-5 sm:mb-7">
          <div className="text-xs text-[#5E5860] dark:text-[#9E97A1]">
            Commercial Hospitality & Retail POS · {businesses.length} Active Workspaces ·{' '}
            <span className="font-mono tabular-nums font-semibold text-[#18161A] dark:text-[#F4F2F0]">
              {formatINR(totalMrr)}
            </span>{' '}
            Demo MRR
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'kn' : 'en')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border border-[#DFDCD6] dark:border-[#2C2833] bg-white dark:bg-[#161519] hover:bg-[#EFECE8] dark:hover:bg-[#232028] transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-wine-700 dark:text-[#E88FA6]" />
              {language === 'en' ? 'ಕನ್ನಡ' : 'English'}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border border-[#DFDCD6] dark:border-[#2C2833] bg-white dark:bg-[#161519] hover:bg-[#EFECE8] dark:hover:bg-[#232028] transition-colors"
            >
              {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
            </button>
          </div>
        </div>

        {/* Architectural Charcoal + White Split Frame */}
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-xl overflow-hidden border border-[#E2DFDA] dark:border-[#26232B] shadow-[0_8px_30px_rgba(20,18,22,0.06)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.45)]">
          {/* Left 7 Cols: Deep Charcoal Editorial Hospitality Showcase */}
          <div className="lg:col-span-7 bg-[#141216] text-[#F4F2F0] p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-8 min-w-0">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-md bg-wine-700 text-white flex items-center justify-center font-display font-bold text-[11px]">
                  QB
                </span>
                <span className="text-xs font-medium text-[#E399AD]">
                  Built for CL-9 Bars & CL-2 Liquor Retail
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-tight font-display leading-[1.15] text-white max-w-xl">
                Modular Business Management & POS Platform
              </h1>

              <p className="text-xs sm:text-sm text-[#ABA4AE] max-w-lg leading-relaxed">
                Configure exact billing, peg-pour, table, KOT, and barcode modules per business from the Platform Admin console, and operate tailored Owner BI and high-speed Staff POS counters.
              </p>
            </div>

            {/* Instant Customer Demo Launchers */}
            <div className="space-y-2.5">
              <div className="text-[11px] font-medium text-[#8C8590]">
                Direct Demo Workspaces
              </div>
              <div className="divide-y divide-white/[0.08] border border-white/[0.08] rounded-lg bg-white/[0.02] overflow-hidden">
                {businesses.slice(0, 2).map((biz) => (
                  <div
                    key={biz.id}
                    className="p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-[11px] font-mono text-[#E399AD]">
                        <span>{biz.type === 'bar' ? 'CL-9 BAR / PUB' : 'CL-2 LIQUOR SHOP'}</span>
                        <span className="text-white/25">·</span>
                        <span className="text-[#9E97A1]">{biz.city}</span>
                      </div>
                      <h2 className="text-sm font-semibold text-white font-display mt-0.5 truncate">
                        {biz.name}
                      </h2>
                      <div className="text-[11px] text-[#958E98] mt-0.5">
                        {biz.enabledModules.length} enabled modules · Owner: {biz.ownerName}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => quickLaunch('owner', biz.id)}
                        className="px-3 py-1.5 min-h-[34px] text-xs font-semibold rounded-md bg-wine-700 hover:bg-wine-600 text-white transition-colors whitespace-nowrap"
                      >
                        Owner BI
                      </button>
                      <button
                        type="button"
                        onClick={() => quickLaunch('staff', biz.id)}
                        className="px-3 py-1.5 min-h-[34px] text-xs font-medium rounded-md border border-white/15 text-[#E5E0E8] hover:bg-white/[0.08] transition-colors whitespace-nowrap"
                      >
                        Staff POS
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 3-Portal Architectural Index */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t border-white/[0.08] text-xs">
              <div>
                <div className="font-semibold text-white">01. Platform Admin</div>
                <p className="text-[#968F9A] mt-1 leading-relaxed">
                  Onboard outlets, govern module toggles, subscriptions, and custom requests.
                </p>
              </div>
              <div>
                <div className="font-semibold text-white">02. Business Owner</div>
                <p className="text-[#968F9A] mt-1 leading-relaxed">
                  Live sales intelligence, peg & bottle velocity, KSBCL inward stock, and GST reports.
                </p>
              </div>
              <div>
                <div className="font-semibold text-white">03. Billing Staff POS</div>
                <p className="text-[#968F9A] mt-1 leading-relaxed">
                  Floor tables, 30/60/90ml pours & KOT for Bars; barcode bottle checkout for Retail.
                </p>
              </div>
            </div>
          </div>

          {/* Right 5 Cols: Precision Sign-In Panel */}
          <div className="lg:col-span-5 bg-white dark:bg-[#161519] p-6 sm:p-8 lg:p-10 flex flex-col justify-center min-w-0">
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-bold font-display text-[#18161A] dark:text-white">
                  Sign in to QuickBill
                </h2>
                <p className="text-xs text-[#635D65] dark:text-[#A099A3] mt-1">
                  Choose a workspace portal below to sign in with pre-configured demo credentials.
                </p>
              </div>

              {/* Portal Segmented Selector */}
              <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#ECEAE6] dark:bg-[#221F27] border border-[#E2DFDA] dark:border-[#2C2833]">
                {(
                  [
                    { id: 'admin' as const, label: 'Admin', icon: ShieldCheck },
                    { id: 'owner' as const, label: 'Owner', icon: Store },
                    { id: 'staff' as const, label: 'Staff POS', icon: ShoppingCart },
                  ]
                ).map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTab(item.id)}
                      className={`flex items-center justify-center gap-1.5 px-2 py-2 min-h-[38px] text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                        tab === item.id
                          ? 'bg-white dark:bg-[#141216] text-wine-700 dark:text-[#F09BB2] shadow-[0_1px_2px_rgba(20,18,22,0.08)]'
                          : 'text-[#5E5860] dark:text-[#A49EA7] hover:text-[#18161A] dark:hover:text-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                {tab === 'admin' && (
                  <>
                    <div>
                      <label className="block text-xs font-medium text-[#353038] dark:text-[#D5CFD8] mb-1.5">
                        Admin Email
                      </label>
                      <input
                        type="email"
                        required
                        value={adminEmail}
                        onChange={(e) => setAdminEmail(e.target.value)}
                        className="qb-input w-full px-3.5 py-2.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#353038] dark:text-[#D5CFD8] mb-1.5">
                        Password
                      </label>
                      <input
                        type="password"
                        required
                        value={adminPass}
                        onChange={(e) => setAdminPass(e.target.value)}
                        className="qb-input w-full px-3.5 py-2.5 text-xs"
                      />
                    </div>
                  </>
                )}

                {tab === 'owner' && (
                  <>
                    <div>
                      <label className="block text-xs font-medium text-[#353038] dark:text-[#D5CFD8] mb-1.5">
                        Select Registered Business
                      </label>
                      <select
                        value={selectedBizId}
                        onChange={(e) => setSelectedBizId(e.target.value)}
                        className="qb-input w-full px-3.5 py-2.5 text-xs"
                      >
                        {businesses.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.name} — {b.type === 'bar' ? 'Bar / Pub' : 'Liquor Shop'}
                          </option>
                        ))}
                      </select>
                    </div>
                    {selectedBiz && (
                      <div className="divide-y divide-[#ECE9E4] dark:divide-[#26232B] border border-[#E6E3DE] dark:border-[#26232B] rounded-lg text-xs">
                        <div className="px-3.5 py-2 flex justify-between">
                          <span className="text-[#665F68] dark:text-[#9E97A1]">Owner</span>
                          <span className="font-semibold text-[#18161A] dark:text-white">
                            {selectedBiz.ownerName}
                          </span>
                        </div>
                        <div className="px-3.5 py-2 flex justify-between">
                          <span className="text-[#665F68] dark:text-[#9E97A1]">Category</span>
                          <span className="font-medium">
                            {selectedBiz.type === 'bar' ? 'Bar / Pub (CL-9)' : 'Liquor Shop (CL-2)'}
                          </span>
                        </div>
                        <div className="px-3.5 py-2 flex justify-between">
                          <span className="text-[#665F68] dark:text-[#9E97A1]">Active Modules</span>
                          <span className="font-mono font-semibold tabular-nums">
                            {selectedBiz.enabledModules.length}
                          </span>
                        </div>
                      </div>
                    )}
                  </>
                )}

                {tab === 'staff' && (
                  <>
                    <div>
                      <label className="block text-xs font-medium text-[#353038] dark:text-[#D5CFD8] mb-1.5">
                        Select Store Counter
                      </label>
                      <select
                        value={selectedBizId}
                        onChange={(e) => setSelectedBizId(e.target.value)}
                        className="qb-input w-full px-3.5 py-2.5 text-xs"
                      >
                        {businesses.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.name} ({b.type === 'bar' ? 'Bar POS' : 'Liquor POS'})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#353038] dark:text-[#D5CFD8] mb-1.5">
                        Cashier / Staff Member
                      </label>
                      <select
                        value={selectedStaffId}
                        onChange={(e) => handleStaffSelect(e.target.value)}
                        className="qb-input w-full px-3.5 py-2.5 text-xs"
                      >
                        {bizStaff.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name} ({s.role} · Max Disc {s.maxDiscountPercent}%)
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#353038] dark:text-[#D5CFD8] mb-1.5">
                        4-Digit POS PIN
                      </label>
                      <input
                        type="password"
                        maxLength={4}
                        required
                        value={staffPin}
                        onChange={(e) => setStaffPin(e.target.value)}
                        className="qb-input w-full px-3.5 py-2.5 text-sm font-mono tracking-[0.4em]"
                      />
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold rounded-md bg-wine-700 hover:bg-wine-800 dark:bg-wine-600 dark:hover:bg-wine-500 text-white transition-colors"
                >
                  <span>
                    {tab === 'admin'
                      ? 'Enter Platform Admin Console'
                      : tab === 'owner'
                      ? 'Enter Business Owner Portal'
                      : 'Launch Billing Staff POS'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className="pt-4 border-t border-[#ECE9E4] dark:border-[#26232B] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6E6770] dark:text-[#968F9A]">
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 shrink-0" />
                  Local session persistence
                </span>
                <span>INR (₹) · EN / ಕನ್ನಡ</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
