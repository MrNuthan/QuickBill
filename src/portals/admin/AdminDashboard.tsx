import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  LifeBuoy,
  MapPin,
  Plus,
  Sliders,
  Wrench,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BusinessType, PlatformActivity } from '../../types';
import { formatINR, formatIndianDate, formatTimeShort } from '../../utils/format';
import { BreakdownDoughnutChart, RevenueLineChart } from '../../components/common/Charts';
import {
  MetricLedger,
  PageHeader,
  SearchInput,
  SegmentedControl,
  StatusIndicator,
  Surface,
  SurfaceHeader,
} from '../../components/common/DesignSystem';

interface AdminDashboardProps {
  onNavigate: (page: string, businessId?: string) => void;
}

type RevenueRange = '7d' | '30d' | '6m' | '1y';

const ACTIVITY_META: Record<
  PlatformActivity['category'],
  { label: string; tone: 'success' | 'brand' | 'warning' | 'info'; nodeClass: string }
> = {
  registration: {
    label: 'Onboarded',
    tone: 'success',
    nodeClass: 'bg-emerald-600 dark:bg-emerald-400',
  },
  module: {
    label: 'Configured',
    tone: 'brand',
    nodeClass: 'bg-wine-700 dark:bg-[#E88FA6]',
  },
  subscription: {
    label: 'Billed',
    tone: 'success',
    nodeClass: 'bg-emerald-600 dark:bg-emerald-400',
  },
  customisation: {
    label: 'In Queue',
    tone: 'warning',
    nodeClass: 'bg-amber-600 dark:bg-amber-400',
  },
  support: {
    label: 'Support',
    tone: 'info',
    nodeClass: 'bg-indigo-600 dark:bg-indigo-400',
  },
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate }) => {
  const { businesses, customisationRequests, supportTickets, activities, theme } = useApp();
  const [revenueRange, setRevenueRange] = useState<RevenueRange>('6m');
  const [bizSearch, setBizSearch] = useState('');
  const [bizTypeFilter, setBizTypeFilter] = useState<'all' | BusinessType>('all');

  const activeCount = businesses.filter((b) => b.status === 'active').length;
  const inactiveCount = businesses.filter((b) => b.status !== 'active').length;
  const totalMrr = businesses
    .filter((b) => b.status === 'active')
    .reduce((sum, b) => sum + b.monthlyFee, 0);
  const pendingCustom = customisationRequests.filter(
    (r) => r.status === 'pending' || r.status === 'in_development'
  ).length;
  const openTickets = supportTickets.filter((t) => t.status !== 'resolved').length;
  const barCount = businesses.filter((b) => b.type === 'bar').length;
  const liquorCount = businesses.filter((b) => b.type === 'liquor_shop').length;
  const totalBusinesses = businesses.length;
  const barPct = totalBusinesses > 0 ? Math.round((barCount / totalBusinesses) * 100) : 0;
  const liquorPct = totalBusinesses > 0 ? 100 - barPct : 0;

  const revenueSeries = useMemo(() => {
    const base = Math.max(totalMrr, 10000);
    if (revenueRange === '7d') {
      const data = [
        Math.round(base * 0.92),
        Math.round(base * 0.94),
        Math.round(base * 0.94),
        Math.round(base * 0.96),
        Math.round(base * 0.98),
        Math.round(base * 0.99),
        totalMrr,
      ];
      return {
        labels: ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
        data,
        subtitle: 'Last 7 days · Active MRR run-rate',
        xAxisLabel: 'Day',
      };
    }
    if (revenueRange === '30d') {
      const data = [
        Math.round(base * 0.84),
        Math.round(base * 0.88),
        Math.round(base * 0.91),
        Math.round(base * 0.96),
        totalMrr,
      ];
      return {
        labels: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4', 'Current'],
        data,
        subtitle: 'Last 30 days · Weekly MRR snapshots',
        xAxisLabel: 'Week',
      };
    }
    if (revenueRange === '1y') {
      const data = [
        7498, 8997, 9997, 10498, 10998, 11498, 12997, 14496, 16496, 17996, 18997, totalMrr,
      ];
      return {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        data,
        subtitle: 'Jan – Dec 2026 · Annual recurring revenue trajectory',
        xAxisLabel: 'Month (2026)',
      };
    }
    const data = [11498, 13997, 16496, 18995, 18997, totalMrr];
    return {
      labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      data,
      subtitle: 'Jul – Dec 2026 · Bar & Liquor Shop subscriptions',
      xAxisLabel: 'Month',
    };
  }, [revenueRange, totalMrr]);

  const rangeGrowthPct = useMemo(() => {
    const first = revenueSeries.data[0] || 1;
    const last = revenueSeries.data[revenueSeries.data.length - 1] || 0;
    const pct = ((last - first) / first) * 100;
    return `${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%`;
  }, [revenueSeries]);

  const filteredBusinesses = useMemo(() => {
    const q = bizSearch.trim().toLowerCase();
    return businesses.filter((b) => {
      const matchType = bizTypeFilter === 'all' || b.type === bizTypeFilter;
      if (!matchType) return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        b.ownerName.toLowerCase().includes(q) ||
        b.city.toLowerCase().includes(q) ||
        b.code.toLowerCase().includes(q)
      );
    });
  }, [businesses, bizSearch, bizTypeFilter]);

  const isDark = theme === 'dark';
  const catColors = isDark ? ['#C43B5E', '#D97706'] : ['#7A1C35', '#B45309'];

  return (
    <div className="space-y-5 min-w-0">
      <PageHeader
        title="Platform Overview"
        description="Monitor SaaS recurring revenue, onboard CL-9 Bars and CL-2 Liquor Shops, and govern enabled customer modules."
        actions={
          <>
            <button
              type="button"
              onClick={() => onNavigate('business-config')}
              className="min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border border-[#DFDCD6] dark:border-[#2E2A35] bg-white dark:bg-[#161519] text-[#2B262E] dark:text-[#E1DCE4] hover:bg-[#EFECE8] dark:hover:bg-[#232028] transition-colors whitespace-nowrap"
            >
              <Sliders className="w-3.5 h-3.5" />
              Configure Modules
            </button>
            <button
              type="button"
              onClick={() => onNavigate('register-business')}
              className="min-h-[38px] inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md bg-wine-700 hover:bg-wine-800 dark:bg-wine-600 dark:hover:bg-wine-500 text-white transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Register Business
            </button>
          </>
        }
      />

      {/* Unified Architectural KPI Ledger Strip (No Generic Floating Card Clones) */}
      <MetricLedger
        items={[
          {
            label: 'Total Registered Businesses',
            value: String(totalBusinesses),
            meta: `${barCount} Bars · ${liquorCount} Liquor Shops`,
          },
          {
            label: 'Active Subscriptions',
            value: String(activeCount),
            meta: `${inactiveCount} inactive or paused`,
            tone: 'positive',
          },
          {
            label: 'Monthly Recurring Revenue',
            value: formatINR(totalMrr),
            meta: 'Active billing cycle · INR',
            delta: rangeGrowthPct,
            tone: 'brand',
          },
          {
            label: 'Pending Customisations',
            value: String(pendingCustom),
            meta: `${openTickets} open support tickets`,
            tone: pendingCustom > 0 ? 'warning' : 'default',
            action:
              pendingCustom > 0
                ? {
                    label: `${pendingCustom} awaiting review · ${openTickets} tickets`,
                    onClick: () => onNavigate('customisation-requests'),
                  }
                : undefined,
          },
        ]}
      />

      {/* Analytics Row: 8-Col MRR Chart + 4-Col Business Category Mix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Surface className="lg:col-span-8 flex flex-col justify-between">
          <SurfaceHeader
            title="Monthly Recurring Revenue"
            subtitle={revenueSeries.subtitle}
            right={
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="text-xs font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400">
                  {rangeGrowthPct}
                </span>
                <SegmentedControl<RevenueRange>
                  value={revenueRange}
                  onChange={setRevenueRange}
                  options={[
                    { value: '7d', label: '7D' },
                    { value: '30d', label: '30D' },
                    { value: '6m', label: '6M' },
                    { value: '1y', label: '1Y' },
                  ]}
                />
              </div>
            }
          />
          <div className="p-4 sm:p-5">
            <RevenueLineChart
              labels={revenueSeries.labels}
              datasets={[{ label: 'MRR (₹)', data: revenueSeries.data }]}
              height={225}
              xAxisLabel={revenueSeries.xAxisLabel}
              yAxisLabel="Revenue (INR)"
            />
          </div>
        </Surface>

        <Surface className="lg:col-span-4 flex flex-col justify-between">
          <SurfaceHeader
            title="Business Category Mix"
            subtitle="Registered outlets by license vertical"
          />
          <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-center">
              <BreakdownDoughnutChart
                labels={['Bar / Pub', 'Liquor Shop']}
                values={[barCount, liquorCount]}
                colors={catColors}
                currencyPrefix={false}
                height={170}
                centerValue={String(totalBusinesses)}
                centerLabel="Registered"
                hideLegend
              />
            </div>

            <div className="divide-y divide-[#EFECE7] dark:divide-[#26232B] border-t border-[#ECE9E4] dark:border-[#26232B] text-xs">
              <div className="py-2.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-[2px] shrink-0"
                    style={{ backgroundColor: catColors[0] }}
                    aria-hidden="true"
                  />
                  <span className="font-medium text-[#2A262D] dark:text-[#E5E0E8] truncate">
                    Bar / Pub (CL-9)
                  </span>
                </div>
                <span className="font-mono tabular-nums font-semibold text-[#18161A] dark:text-white shrink-0">
                  {barCount}{' '}
                  <span className="text-[11px] font-normal text-[#6E6770] dark:text-[#98919B]">
                    ({barPct}%)
                  </span>
                </span>
              </div>

              <div className="py-2.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-[2px] shrink-0"
                    style={{ backgroundColor: catColors[1] }}
                    aria-hidden="true"
                  />
                  <span className="font-medium text-[#2A262D] dark:text-[#E5E0E8] truncate">
                    Liquor Shop (CL-2)
                  </span>
                </div>
                <span className="font-mono tabular-nums font-semibold text-[#18161A] dark:text-white shrink-0">
                  {liquorCount}{' '}
                  <span className="text-[11px] font-normal text-[#6E6770] dark:text-[#98919B]">
                    ({liquorPct}%)
                  </span>
                </span>
              </div>
            </div>
          </div>
        </Surface>
      </div>

      {/* Operations Row: 8-Col Filterable Registered Businesses Table + 4-Col Vertical Activity Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <Surface className="lg:col-span-8 overflow-hidden">
          <SurfaceHeader
            title="Registered Businesses"
            subtitle="Active customer workspaces, locations, subscriptions, and direct module access"
            right={
              <button
                type="button"
                onClick={() => onNavigate('businesses')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-wine-700 dark:text-[#E88FA6] hover:underline whitespace-nowrap"
              >
                Full Directory
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            }
          />

          {/* Compact Filter Strip */}
          <div className="px-4 sm:px-5 py-3 border-b border-[#EFECE7] dark:border-[#26232B] bg-[#FAF9F7] dark:bg-[#131216] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <SearchInput
              value={bizSearch}
              onChange={setBizSearch}
              placeholder="Filter by outlet, owner, or city..."
              className="flex-1 sm:max-w-xs"
            />
            <SegmentedControl<'all' | BusinessType>
              value={bizTypeFilter}
              onChange={setBizTypeFilter}
              options={[
                { value: 'all', label: 'All', count: totalBusinesses },
                { value: 'bar', label: 'Bars', count: barCount },
                { value: 'liquor_shop', label: 'Liquor', count: liquorCount },
              ]}
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#ECE9E4] dark:border-[#26232B] bg-[#FAF9F7] dark:bg-[#131216] text-[11px] font-semibold text-[#665F68] dark:text-[#9E97A1]">
                  <th className="py-2.5 px-4">Business</th>
                  <th className="py-2.5 px-3 hidden sm:table-cell">Category</th>
                  <th className="py-2.5 px-3 hidden md:table-cell">Location</th>
                  <th className="py-2.5 px-3">Subscription</th>
                  <th className="py-2.5 px-3 hidden xl:table-cell">Registered</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EDE8] dark:divide-[#242129] text-xs">
                {filteredBusinesses.map((biz) => (
                  <tr
                    key={biz.id}
                    className="hover:bg-[#FAF8F6] dark:hover:bg-[#1C1A21] transition-colors"
                  >
                    <td className="py-3 px-4 min-w-[140px]">
                      <div className="font-semibold text-[#18161A] dark:text-[#F4F2F0] leading-snug">
                        {biz.name}
                      </div>
                      <div className="text-[11px] text-[#665F68] dark:text-[#98919B] mt-0.5 truncate">
                        {biz.ownerName}
                        <span className="md:hidden"> · {biz.city}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3 hidden sm:table-cell whitespace-nowrap text-[#3A353D] dark:text-[#D5CFD8]">
                      {biz.type === 'bar' ? 'Bar / Pub' : 'Liquor Shop'}
                    </td>
                    <td className="py-3 px-3 hidden md:table-cell whitespace-nowrap text-[#5E5860] dark:text-[#A49EA7]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 opacity-70 shrink-0" />
                        {biz.city}
                      </span>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <StatusIndicator
                        label={biz.status === 'active' ? 'Active' : 'Inactive'}
                        tone={biz.status === 'active' ? 'success' : 'warning'}
                      />
                      <div className="text-[11px] font-mono tabular-nums text-[#665F68] dark:text-[#98919B] mt-0.5">
                        {formatINR(biz.monthlyFee)}/mo
                      </div>
                    </td>
                    <td className="py-3 px-3 hidden xl:table-cell whitespace-nowrap font-mono tabular-nums text-[11px] text-[#665F68] dark:text-[#98919B]">
                      {formatIndianDate(biz.registeredAt)}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onNavigate('business-details', biz.id)}
                          className="px-2.5 py-1.5 text-[11px] font-semibold rounded-md border border-[#DFDCD6] dark:border-[#302C37] bg-white dark:bg-[#1B1920] text-[#242026] dark:text-[#E4DFE6] hover:bg-[#F2F0EC] dark:hover:bg-[#25222B] transition-colors"
                        >
                          Manage
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigate('business-config', biz.id)}
                          className="hidden sm:inline-flex px-2.5 py-1.5 text-[11px] font-semibold rounded-md bg-[#FBF3F5] dark:bg-[#2A151E] text-wine-700 dark:text-[#F09BB2] hover:bg-wine-100 dark:hover:bg-[#381C28] transition-colors"
                        >
                          Modules
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredBusinesses.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-8 text-center text-xs text-[#6E6770] dark:text-[#98919B]"
                    >
                      No businesses match "{bizSearch}".
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Surface>

        {/* Editorial Vertical Activity Timeline */}
        <Surface className="lg:col-span-4 flex flex-col justify-between">
          <SurfaceHeader
            title="Recent Activity"
            subtitle="Live platform audit trail"
          />

          <div className="p-4 sm:p-5">
            <ol className="relative border-l border-[#E6E3DE] dark:border-[#2A2630] ml-1.5 space-y-4">
              {activities.slice(0, 6).map((act) => {
                const meta = ACTIVITY_META[act.category];
                return (
                  <li key={act.id} className="pl-4 relative">
                    <span
                      className={`w-2 h-2 rounded-[2px] absolute -left-[4.5px] top-1.5 ring-4 ring-white dark:ring-[#161519] ${meta.nodeClass}`}
                      aria-hidden="true"
                    />
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs text-[#242026] dark:text-[#E4DFE6] leading-snug">
                        <span className="font-semibold text-[#18161A] dark:text-white">
                          {act.actor}
                        </span>{' '}
                        {act.action}{' '}
                        <span className="font-semibold text-[#18161A] dark:text-white">
                          {act.target}
                        </span>
                      </p>
                      <span className="text-[10px] font-mono tabular-nums text-[#6E6770] dark:text-[#968F9A] shrink-0 mt-0.5">
                        {formatTimeShort(act.timestamp)}
                      </span>
                    </div>
                    <div className="mt-1">
                      <StatusIndicator label={meta.label} tone={meta.tone} />
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="px-4 sm:px-5 py-3 border-t border-[#ECE9E4] dark:border-[#26232B] bg-[#FAF9F7] dark:bg-[#131216] flex flex-wrap items-center justify-between gap-2 text-xs">
            <button
              type="button"
              onClick={() => onNavigate('customisation-requests')}
              className="inline-flex items-center gap-1.5 font-semibold text-wine-700 dark:text-[#E88FA6] hover:underline whitespace-nowrap"
            >
              <Wrench className="w-3.5 h-3.5" />
              {pendingCustom} Custom Requests
            </button>
            <button
              type="button"
              onClick={() => onNavigate('support')}
              className="inline-flex items-center gap-1.5 font-medium text-[#5E5860] dark:text-[#A49EA7] hover:text-[#18161A] dark:hover:text-white whitespace-nowrap"
            >
              <LifeBuoy className="w-3.5 h-3.5" />
              {openTickets} Open Tickets
            </button>
          </div>
        </Surface>
      </div>
    </div>
  );
};
