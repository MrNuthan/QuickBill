import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Bell,
  ChevronDown,
  Globe,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useTranslator } from '../../i18n/translations';
import { PortalType } from '../../types';

export interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  group?: string;
  count?: number;
}

interface PortalShellProps {
  portalTitle: string;
  contextSubtitle: string;
  navItems: NavItem[];
  activePage: string;
  onSelectPage: (id: string) => void;
  userName: string;
  userRole: string;
  headerRight?: React.ReactNode;
  businessSelector?: React.ReactNode;
  defaultCollapsed?: boolean;
  children: React.ReactNode;
}

export const PortalShell: React.FC<PortalShellProps> = ({
  portalTitle,
  contextSubtitle,
  navItems,
  activePage,
  onSelectPage,
  userName,
  userRole,
  headerRight,
  businessSelector,
  defaultCollapsed = false,
  children,
}) => {
  const { language, setLanguage, theme, toggleTheme, setPortal, portal, activities } = useApp();
  const t = useTranslator(language);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(defaultCollapsed);
  const [notifOpen, setNotifOpen] = useState(false);
  const [switchOpen, setSwitchOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  // Sync collapse preference when switching between POS and management views or resizing
  useEffect(() => {
    const syncViewport = () => {
      if (window.innerWidth >= 768 && window.innerWidth < 1180) {
        setSidebarCollapsed(true);
      } else if (window.innerWidth >= 1180) {
        setSidebarCollapsed(defaultCollapsed);
      }
    };
    syncViewport();
    window.addEventListener('resize', syncViewport);
    return () => window.removeEventListener('resize', syncViewport);
  }, [defaultCollapsed]);

  // Dismiss dropdowns on outside click or Escape
  useEffect(() => {
    if (!notifOpen && !switchOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
        setSwitchOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setNotifOpen(false);
        setSwitchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [notifOpen, switchOpen]);

  const activeNav = navItems.find((n) => n.id === activePage);

  const groupedNav = navItems.reduce<{ group: string; items: NavItem[] }[]>((acc, item) => {
    const grp = item.group || 'Main';
    const existing = acc.find((g) => g.group === grp);
    if (existing) {
      existing.items.push(item);
    } else {
      acc.push({ group: grp, items: [item] });
    }
    return acc;
  }, []);

  const switchPortalTarget = (target: PortalType) => {
    setSwitchOpen(false);
    setPortal(target);
  };

  const initials = userName
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  /**
   * Deep charcoal commercial navigation rail (#141216) across light & dark modes
   * for crisp architectural contrast against the refined neutral workspace.
   */
  const renderSidebarContent = (isCompact: boolean) => (
    <div className="flex flex-col h-full bg-[#141216] text-[#ECEAE8]">
      {/* Brand Header */}
      <div
        className={`h-14 sm:h-[60px] flex items-center border-b border-white/[0.08] shrink-0 ${
          isCompact ? 'justify-center px-2' : 'justify-between px-4'
        }`}
      >
        <button
          type="button"
          onClick={() => {
            onSelectPage(navItems[0]?.id || 'dashboard');
            setMobileOpen(false);
          }}
          className="flex items-center gap-2.5 text-left min-w-0 group"
          title="QuickBill"
        >
          <span className="w-8 h-8 rounded-md bg-wine-700 group-hover:bg-wine-600 text-white flex items-center justify-center font-display font-bold text-xs tracking-tight shrink-0 transition-colors shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]">
            QB
          </span>
          {!isCompact && (
            <div className="min-w-0">
              <div className="text-[14px] font-bold tracking-tight text-white font-display leading-tight truncate">
                QuickBill
              </div>
              <div className="text-[11px] text-[#E399AD] font-medium truncate">
                {portalTitle}
              </div>
            </div>
          )}
        </button>

        {/* Mobile close */}
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="md:hidden p-2 rounded-md text-[#9E97A1] hover:text-white hover:bg-white/[0.07] transition-colors"
          aria-label="Close navigation"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Collapse on desktop/tablet */}
        {!isCompact && (
          <button
            type="button"
            onClick={() => setSidebarCollapsed(true)}
            className="hidden md:flex p-1.5 rounded-md text-[#8E8791] hover:text-white hover:bg-white/[0.07] transition-colors"
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Expand rail button */}
      {isCompact && (
        <div className="hidden md:flex justify-center py-2.5 border-b border-white/[0.08]">
          <button
            type="button"
            onClick={() => setSidebarCollapsed(false)}
            className="p-2 rounded-md text-[#8E8791] hover:text-white hover:bg-white/[0.07] transition-colors"
            title="Expand sidebar"
            aria-label="Expand sidebar"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Store / Cashier Selector inside Charcoal Sidebar */}
      {businessSelector && !isCompact && (
        <div className="px-3.5 py-3 border-b border-white/[0.08] bg-white/[0.02] shrink-0">
          {businessSelector}
        </div>
      )}

      {/* Navigation Sections */}
      <nav className={`flex-1 overflow-y-auto py-3.5 space-y-5 ${isCompact ? 'px-2' : 'px-3'}`}>
        {groupedNav.map((section) => (
          <div key={section.group}>
            {groupedNav.length > 1 && !isCompact && (
              <div className="px-2.5 mb-1.5 text-[11px] font-medium text-[#807984]">
                {section.group}
              </div>
            )}
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = item.id === activePage;
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={isCompact ? item.label : undefined}
                    onClick={() => {
                      onSelectPage(item.id);
                      setMobileOpen(false);
                    }}
                    className={`w-full flex items-center rounded-md text-[13px] transition-colors ${
                      isCompact
                        ? 'justify-center p-2.5'
                        : 'justify-between gap-2.5 px-2.5 py-2 text-left'
                    } ${
                      isActive
                        ? 'bg-wine-700 text-white font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]'
                        : 'text-[#BDB7C0] hover:bg-white/[0.06] hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-white' : 'text-[#8B848E]'
                        }`}
                      />
                      {!isCompact && <span className="truncate">{item.label}</span>}
                    </span>
                    {!isCompact && typeof item.count === 'number' && item.count > 0 && (
                      <span
                        className={`text-[11px] font-mono tabular-nums shrink-0 ${
                          isActive ? 'text-white/90 font-semibold' : 'text-[#E399AD] font-semibold'
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Profile & Exit */}
      <div
        className={`border-t border-white/[0.08] shrink-0 bg-[#100E12] ${
          isCompact ? 'p-2 flex flex-col items-center gap-2' : 'p-3 space-y-2.5'
        }`}
      >
        {isCompact ? (
          <>
            <div
              className="w-8 h-8 rounded-md bg-wine-700/25 border border-wine-500/35 text-[#F09BB2] flex items-center justify-center text-[11px] font-bold"
              title={`${userName} — ${userRole}`}
            >
              {initials}
            </div>
            <button
              type="button"
              onClick={() => setPortal('entry')}
              className="p-2 rounded-md border border-white/[0.1] text-[#B8B2BA] hover:text-white hover:bg-white/[0.07] transition-colors"
              title={t('logout')}
              aria-label={t('logout')}
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </>
        ) : (
          <>
            <div className="flex items-center gap-2.5 px-1">
              <div className="w-8 h-8 rounded-md bg-wine-700/25 border border-wine-500/35 text-[#F09BB2] flex items-center justify-center text-[11px] font-bold shrink-0">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-white truncate">
                  {userName}
                </div>
                <div className="text-[11px] text-[#958E98] truncate">
                  {userRole}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setPortal('entry')}
              className="w-full flex items-center justify-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md border border-white/[0.1] text-[#C8C2CA] hover:text-white hover:bg-white/[0.07] transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t('logout')}</span>
            </button>
          </>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F5F4F2] dark:bg-[#0C0B0E] text-[#18161A] dark:text-[#F4F2F0] overflow-x-clip">
      {/* Desktop & Tablet Charcoal Navigation Rail */}
      <aside
        className={`hidden md:flex md:flex-col shrink-0 border-r border-black/15 dark:border-white/[0.06] sticky top-0 h-screen transition-[width] duration-200 ${
          sidebarCollapsed ? 'w-[62px]' : 'w-60 xl:w-[252px]'
        }`}
      >
        {renderSidebarContent(sidebarCollapsed)}
      </aside>

      {/* Mobile Slide-Out Charcoal Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden flex bg-black/60 backdrop-blur-[1px]"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="w-[272px] max-w-[84vw] h-full shadow-2xl border-r border-white/[0.08]"
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebarContent(false)}
          </aside>
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Refined Architectural Top Bar */}
        <header className="h-14 sm:h-[60px] sticky top-0 z-30 bg-white/95 dark:bg-[#141216]/95 backdrop-blur border-b border-[#E6E3DE] dark:border-[#242129] px-3 sm:px-5 lg:px-6 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="md:hidden p-2 -ml-1 rounded-md text-[#474149] dark:text-[#C5BFC8] hover:bg-[#ECEAE6] dark:hover:bg-[#232028] shrink-0"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-xs text-[#6E6770] dark:text-[#98919B] min-w-0">
                <span className="truncate max-w-[120px] sm:max-w-[220px] md:max-w-none">
                  {contextSubtitle}
                </span>
                <span aria-hidden="true" className="hidden sm:inline shrink-0 text-[#B8B2BA] dark:text-[#524C57]">
                  /
                </span>
                <span className="hidden sm:inline font-semibold text-[#18161A] dark:text-[#F4F2F0] truncate">
                  {activeNav?.label || portalTitle}
                </span>
              </div>
              <div className="sm:hidden text-xs font-semibold text-[#18161A] dark:text-[#F4F2F0] truncate leading-tight">
                {activeNav?.label || portalTitle}
              </div>
            </div>
          </div>

          <div ref={dropdownRef} className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {headerRight}

            {/* Portal Quick Switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setSwitchOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[34px] text-xs font-medium rounded-md border border-[#DFDCD6] dark:border-[#2C2833] bg-[#FAF9F7] dark:bg-[#1B1920] text-[#2F2A32] dark:text-[#DFDAE2] hover:bg-[#EFECE8] dark:hover:bg-[#25222B] transition-colors whitespace-nowrap"
                title={t('switchPortal')}
              >
                <ArrowLeftRight className="w-3.5 h-3.5 text-wine-700 dark:text-[#E88FA6]" />
                <span className="hidden lg:inline">{t('switchPortal')}</span>
                <ChevronDown className="w-3 h-3 opacity-60 hidden sm:inline" />
              </button>

              {switchOpen && (
                <div className="qb-animate-dropdown absolute right-0 mt-1.5 w-60 max-w-[calc(100vw-1.5rem)] bg-white dark:bg-[#1A181E] border border-[#E2DFDA] dark:border-[#2D2934] rounded-lg shadow-xl py-1.5 z-40">
                  <div className="px-3 py-1.5 text-[11px] font-medium text-[#6E6770] dark:text-[#98919B] border-b border-[#EFECE7] dark:border-[#26232B] mb-1">
                    Switch Workspace Portal
                  </div>
                  {(
                    [
                      { id: 'admin', label: t('portalAdmin'), sub: 'Company SaaS Operations' },
                      { id: 'owner', label: t('portalOwner'), sub: 'Store BI & Management' },
                      { id: 'staff', label: t('portalStaff'), sub: 'Fast Counter & Table POS' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => switchPortalTarget(item.id)}
                      className={`w-full text-left px-3 py-2 text-xs transition-colors ${
                        portal === item.id
                          ? 'bg-[#FBF3F5] dark:bg-[#2A151E] text-wine-700 dark:text-[#F09BB2] font-semibold'
                          : 'text-[#242026] dark:text-[#E4DFE6] hover:bg-[#F5F4F2] dark:hover:bg-[#232028]'
                      }`}
                    >
                      <div>{item.label}</div>
                      <div className="text-[11px] font-normal text-[#6E6770] dark:text-[#968F99]">
                        {item.sub}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Language Toggle */}
            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'kn' : 'en')}
              className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 min-h-[34px] text-xs font-medium rounded-md border border-[#DFDCD6] dark:border-[#2C2833] bg-white dark:bg-[#1B1920] text-[#353038] dark:text-[#DDD8DF] hover:bg-[#F2F0EC] dark:hover:bg-[#25222B] transition-colors whitespace-nowrap"
              title="Switch English / Kannada"
            >
              <Globe className="w-3.5 h-3.5 text-[#6E6770] dark:text-[#A49EA7]" />
              <span>{language === 'en' ? 'ಕನ್ನಡ' : 'EN'}</span>
            </button>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-md border border-[#DFDCD6] dark:border-[#2C2833] bg-white dark:bg-[#1B1920] text-[#353038] dark:text-[#DDD8DF] hover:bg-[#F2F0EC] dark:hover:bg-[#25222B] transition-colors"
              title={theme === 'light' ? t('darkMode') : t('lightMode')}
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setSwitchOpen(false);
                }}
                className="p-2 min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-md border border-[#DFDCD6] dark:border-[#2C2833] bg-white dark:bg-[#1B1920] text-[#353038] dark:text-[#DDD8DF] hover:bg-[#F2F0EC] dark:hover:bg-[#25222B] transition-colors"
                aria-label={t('notifications')}
              >
                <Bell className="w-3.5 h-3.5" />
              </button>
              {notifOpen && (
                <div className="qb-animate-dropdown absolute right-0 mt-1.5 w-72 sm:w-80 max-w-[calc(100vw-1.5rem)] bg-white dark:bg-[#1A181E] border border-[#E2DFDA] dark:border-[#2D2934] rounded-lg shadow-xl z-40 overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-[#ECE9E4] dark:border-[#26232B] flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#18161A] dark:text-white">
                      {t('notifications')}
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs text-[#6E6770] hover:text-[#18161A] dark:hover:text-white"
                    >
                      Close
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#F0EDE8] dark:divide-[#242129]">
                    {activities.slice(0, 6).map((act) => (
                      <div key={act.id} className="px-4 py-2.5 text-xs">
                        <div className="font-medium text-[#18161A] dark:text-[#F4F2F0]">
                          {act.actor}
                        </div>
                        <div className="text-[#5E5860] dark:text-[#A49EA7] mt-0.5 leading-snug">
                          {act.action}{' '}
                          <span className="font-medium text-[#2A262D] dark:text-[#E5E0E8]">
                            {act.target}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Compact User Initials */}
            <div
              className="hidden sm:flex w-8 h-8 rounded-md bg-[#141216] dark:bg-wine-700/30 border border-black/10 dark:border-wine-500/35 text-white dark:text-[#F09BB2] items-center justify-center text-[11px] font-bold shrink-0"
              title={`${userName} · ${userRole}`}
            >
              {initials}
            </div>
          </div>
        </header>

        {/* Workspace Viewport */}
        <main className="flex-1 min-w-0 p-3.5 sm:p-5 lg:p-6 max-w-[1640px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
