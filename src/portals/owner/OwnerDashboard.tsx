import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  ExternalLink,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatINR, formatTimeShort } from '../../utils/format';
import {
  BreakdownDoughnutChart,
  MetricBarChart,
  RevenueLineChart,
} from '../../components/common/Charts';
import { ReceiptModal } from '../../components/common/ReceiptModal';
import { Bill } from '../../types';
import {
  PageHeader,
  SegmentedControl,
  StatusIndicator,
  Surface,
  SurfaceHeader,
} from '../../components/common/DesignSystem';

interface OwnerDashboardProps {
  onNavigate: (page: string) => void;
}

export const OwnerDashboard: React.FC<OwnerDashboardProps> = ({ onNavigate }) => {
  const {
    activeBusiness,
    bills,
    products,
    tables,
    shifts,
    reconciliations,
    purchases,
    setPortal,
  } = useApp();
  const [chartRange, setChartRange] = useState<'daily' | 'weekly'>('daily');
  const [previewBill, setPreviewBill] = useState<Bill | null>(null);

  const isBar = activeBusiness.type === 'bar';
  const bizBills = bills.filter((b) => b.businessId === activeBusiness.id);
  const completedBills = bizBills.filter((b) => b.status === 'completed');
  const bizProducts = products.filter((p) => p.businessId === activeBusiness.id);
  const bizTables = tables.filter((t) => t.businessId === activeBusiness.id);
  const bizShifts = shifts.filter((s) => s.businessId === activeBusiness.id);
  const bizRecons = reconciliations.filter((r) => r.businessId === activeBusiness.id);
  const bizPurchases = purchases.filter((p) => p.businessId === activeBusiness.id);

  const todaysSales = completedBills.reduce((s, b) => s + b.totalAmount, 0);
  const totalBills = completedBills.length;
  const avgBillValue = totalBills > 0 ? Math.round(todaysSales / totalBills) : 0;

  const cashTotal = completedBills.reduce(
    (s, b) =>
      s +
      (b.paymentMethod === 'cash'
        ? b.totalAmount
        : b.paymentMethod === 'split'
        ? b.splitDetail?.cash || 0
        : 0),
    0
  );
  const upiTotal = completedBills.reduce(
    (s, b) =>
      s +
      (b.paymentMethod === 'upi'
        ? b.totalAmount
        : b.paymentMethod === 'split'
        ? b.splitDetail?.upi || 0
        : 0),
    0
  );
  const cardTotal = completedBills.reduce(
    (s, b) =>
      s +
      (b.paymentMethod === 'card'
        ? b.totalAmount
        : b.paymentMethod === 'split'
        ? b.splitDetail?.card || 0
        : 0),
    0
  );
  const creditTotal = completedBills.reduce(
    (s, b) => s + (b.paymentMethod === 'credit' ? b.totalAmount : 0),
    0
  );
  const totalCollections = cashTotal + upiTotal + cardTotal;
  const settledDenom = Math.max(totalCollections + creditTotal, 1);
  const cashPct = Math.round((cashTotal / settledDenom) * 100);
  const upiPct = Math.round((upiTotal / settledDenom) * 100);
  const cardPct = Math.max(0, 100 - cashPct - upiPct);

  const inventoryValue = bizProducts.reduce((s, p) => s + p.stockQty * p.costPrice, 0);
  const lowStockProducts = bizProducts.filter((p) => p.stockQty <= p.reorderLevel);

  // Best-selling products
  const productSalesMap = new Map<
    string,
    { name: string; brand: string; qty: number; revenue: number }
  >();
  completedBills.forEach((bill) => {
    bill.items.forEach((item) => {
      const prev = productSalesMap.get(item.productId) || {
        name: item.name,
        brand: item.brand,
        qty: 0,
        revenue: 0,
      };
      prev.qty += item.qty;
      prev.revenue += item.unitPrice * item.qty;
      productSalesMap.set(item.productId, prev);
    });
  });
  const bestSellers = Array.from(productSalesMap.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  // Bar-specific metrics (aligned with POS 4-state table model)
  const occupiedTables = bizTables.filter(
    (t) => t.currentCart.length > 0 || t.status === 'occupied' || t.status === 'billed'
  );
  const reservedTables = bizTables.filter(
    (t) => t.status === 'reserved' && t.currentCart.length === 0
  );
  const runningTableValue = occupiedTables.reduce(
    (sum, t) => sum + t.currentCart.reduce((s, i) => s + i.unitPrice * i.qty, 0),
    0
  );
  const bevSales = completedBills.reduce(
    (sum, b) =>
      sum + b.items.filter((i) => i.itemKind !== 'food').reduce((s, i) => s + i.unitPrice * i.qty, 0),
    0
  );
  const foodSales = completedBills.reduce(
    (sum, b) =>
      sum + b.items.filter((i) => i.itemKind === 'food').reduce((s, i) => s + i.unitPrice * i.qty, 0),
    0
  );
  const bevFoodTotal = Math.max(bevSales + foodSales, 1);
  const bevPct = Math.round((bevSales / bevFoodTotal) * 100);
  const foodPct = 100 - bevPct;

  const pegSalesBreakdown = [30, 60, 90, 750].map((ml) => {
    const qty = completedBills.reduce(
      (sum, b) =>
        sum + b.items.filter((i) => i.pegMl === ml).reduce((s, i) => s + i.qty, 0),
      0
    );
    return { label: ml === 750 ? 'Full Bottle' : `${ml}ml Peg`, qty };
  });
  const maxPegQty = Math.max(...pegSalesBreakdown.map((p) => p.qty), 1);
  const latestVariance = bizRecons[0]?.varianceValue ?? 0;

  // Liquor Shop-specific metrics
  const barcodeBills = completedBills.filter((b) => b.billingSource === 'barcode').length;
  const barcodeRate = totalBills > 0 ? Math.round((barcodeBills / totalBills) * 100) : 0;
  const purchaseTotal = bizPurchases.reduce((s, p) => s + p.totalAmount, 0);
  const bottleSizes = [180, 375, 650, 750].map((ml) => {
    const prodIds = new Set(bizProducts.filter((p) => p.bottleSizeMl === ml).map((p) => p.id));
    const sold = completedBills.reduce(
      (sum, b) => sum + b.items.filter((i) => prodIds.has(i.productId)).reduce((s, i) => s + i.qty, 0),
      0
    );
    return { label: `${ml}ml`, sold };
  });
  const brandSalesMap = new Map<string, number>();
  completedBills.forEach((b) => {
    b.items.forEach((i) => {
      brandSalesMap.set(i.brand, (brandSalesMap.get(i.brand) || 0) + i.unitPrice * i.qty);
    });
  });
  const topBrands = Array.from(brandSalesMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  const topBrandMax = Math.max(topBrands[0]?.[1] || 1, 1);

  const salesChartLabels =
    chartRange === 'daily'
      ? ['12 PM', '2 PM', '4 PM', '6 PM', '8 PM', '10 PM']
      : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const salesChartData =
    chartRange === 'daily'
      ? [
          Math.round(todaysSales * 0.08),
          Math.round(todaysSales * 0.14),
          Math.round(todaysSales * 0.16),
          Math.round(todaysSales * 0.24),
          Math.round(todaysSales * 0.22),
          Math.round(todaysSales * 0.16),
        ]
      : [42800, 39500, 48200, 54900, 78400, 96200, Math.max(todaysSales, 24500)];

  return (
    <div className="space-y-5 min-w-0">
      <PageHeader
        eyebrow={`${isBar ? 'Bar & Pub Operations · CL-9' : 'Liquor Retail · CL-2'} · ${activeBusiness.city} · ${activeBusiness.enabledModules.length} active modules`}
        title={activeBusiness.name}
        actions={
          <button
            type="button"
            onClick={() => setPortal('staff')}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md bg-wine-700 hover:bg-wine-800 dark:bg-wine-600 dark:hover:bg-wine-500 text-white transition-colors whitespace-nowrap"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Launch POS Counter
          </button>
        }
      />

      {/* Signature Executive Financial Command Band (Asymmetric BI Layout — Not 4 Generic Boxes) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        {/* Left 5 Cols: Deep Charcoal Focal Revenue Block */}
        <div className="lg:col-span-5 rounded-lg bg-[#141216] text-[#F4F2F0] border border-[#26232B] p-5 sm:p-6 flex flex-col justify-between gap-5 shadow-[0_4px_20px_rgba(20,18,22,0.08)]">
          <div>
            <div className="flex items-center justify-between gap-2 text-xs text-[#A49EA7]">
              <span>Today&apos;s Net Sales</span>
              <span className="font-mono tabular-nums text-[#E399AD] font-semibold">
                {totalBills} bills · Avg {formatINR(avgBillValue)}
              </span>
            </div>
            <div className="text-3xl sm:text-[34px] font-bold font-mono tabular-nums tracking-tight text-white mt-2">
              {formatINR(todaysSales)}
            </div>
          </div>

          {/* Live Payment Tender Mix Proportional Bar */}
          <div className="space-y-2.5 pt-4 border-t border-white/[0.08]">
            <div className="flex items-center justify-between text-[11px] text-[#9E97A1]">
              <span>Collection Split</span>
              <span className="font-mono tabular-nums text-[#E5E0E8]">
                {cashPct}% Cash · {upiPct}% UPI · {cardPct}% Card
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-white/[0.08] overflow-hidden flex">
              <div
                style={{ width: `${cashPct}%` }}
                className="bg-wine-500 h-full transition-all"
                title={`Cash: ${formatINR(cashTotal)}`}
              />
              <div
                style={{ width: `${upiPct}%` }}
                className="bg-emerald-500 h-full transition-all"
                title={`UPI: ${formatINR(upiTotal)}`}
              />
              <div
                style={{ width: `${cardPct}%` }}
                className="bg-amber-500 h-full transition-all"
                title={`Card: ${formatINR(cardTotal)}`}
              />
            </div>
            <div className="grid grid-cols-3 gap-2 pt-1 text-[11px]">
              <div className="min-w-0">
                <div className="text-[#968F9A]">Cash</div>
                <div className="font-mono tabular-nums font-semibold text-white truncate">
                  {formatINR(cashTotal)}
                </div>
              </div>
              <div className="min-w-0">
                <div className="text-[#968F9A]">UPI</div>
                <div className="font-mono tabular-nums font-semibold text-white truncate">
                  {formatINR(upiTotal)}
                </div>
              </div>
              <div className="min-w-0">
                <div className="text-[#968F9A]">Card</div>
                <div className="font-mono tabular-nums font-semibold text-white truncate">
                  {formatINR(cardTotal)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right 7 Cols: Structured Two-Tier Operational BI Ledger */}
        <Surface className="lg:col-span-7 overflow-hidden flex flex-col justify-between">
          {/* Primary 3-Col Horizontal Financial KPIs (2-col on mobile, 3-col on sm+) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 divide-x divide-y sm:divide-y-0 divide-[#ECE9E4] dark:divide-[#26232B] flex-1">
            <div className="p-4 sm:p-5 flex flex-col justify-between min-w-0">
              <span className="text-[11px] sm:text-xs font-medium text-[#5E5860] dark:text-[#A49EA7]">
                Total Collections
              </span>
              <div className="qb-kpi-value text-[#18161A] dark:text-white mt-2 truncate">
                {formatINR(totalCollections)}
              </div>
              <div className="text-[11px] text-[#6E6770] dark:text-[#98919B] mt-1.5 truncate">
                Cash + UPI + Card settled
              </div>
            </div>

            <div className="p-4 sm:p-5 flex flex-col justify-between min-w-0">
              <span className="text-[11px] sm:text-xs font-medium text-[#5E5860] dark:text-[#A49EA7]">
                Inventory Valuation
              </span>
              <div className="qb-kpi-value text-[#18161A] dark:text-white mt-2 truncate">
                {formatINR(inventoryValue)}
              </div>
              <div className="text-[11px] text-[#6E6770] dark:text-[#98919B] mt-1.5 truncate">
                {bizProducts.length} active SKUs at cost
              </div>
            </div>

            <div className="col-span-2 sm:col-span-1 p-4 sm:p-5 flex flex-col justify-between min-w-0">
              <span className="text-[11px] sm:text-xs font-medium text-[#5E5860] dark:text-[#A49EA7]">
                Low Stock Alerts
              </span>
              <div
                className={`qb-kpi-value mt-2 ${
                  lowStockProducts.length > 0
                    ? 'text-amber-700 dark:text-amber-400'
                    : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                {lowStockProducts.length}
              </div>
              <div className="text-[11px] mt-1.5 truncate">
                {lowStockProducts.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => onNavigate('inventory')}
                    className="text-wine-700 dark:text-[#F09BB2] hover:underline font-semibold"
                  >
                    Inspect & restock →
                  </button>
                ) : (
                  <span className="text-[#6E6770] dark:text-[#98919B]">Stock levels healthy</span>
                )}
              </div>
            </div>
          </div>

          {/* Secondary Operational Strip (Category-Aware Live Metrics) */}
          <div className="grid grid-cols-3 divide-x divide-[#ECE9E4] dark:divide-[#26232B] border-t border-[#ECE9E4] dark:border-[#26232B] bg-[#FAF9F7] dark:bg-[#131216]">
            {isBar ? (
              <>
                <div className="px-3.5 sm:px-5 py-3 min-w-0">
                  <div className="text-[10px] sm:text-[11px] text-[#665F68] dark:text-[#9E97A1] truncate">
                    Floor Occupancy
                  </div>
                  <div className="text-xs sm:text-sm font-bold font-mono tabular-nums text-[#18161A] dark:text-white mt-0.5 truncate">
                    {occupiedTables.length}/{bizTables.length} active
                  </div>
                </div>
                <div className="px-3.5 sm:px-5 py-3 min-w-0">
                  <div className="text-[10px] sm:text-[11px] text-[#665F68] dark:text-[#9E97A1] truncate">
                    Running Tabs
                  </div>
                  <div className="text-xs sm:text-sm font-bold font-mono tabular-nums text-wine-700 dark:text-[#F09BB2] mt-0.5 truncate">
                    {formatINR(runningTableValue)}
                  </div>
                </div>
                <div className="px-3.5 sm:px-5 py-3 min-w-0">
                  <div className="text-[10px] sm:text-[11px] text-[#665F68] dark:text-[#9E97A1] truncate">
                    Stock Variance
                  </div>
                  <div
                    className={`text-xs sm:text-sm font-bold font-mono tabular-nums mt-0.5 truncate ${
                      latestVariance < 0
                        ? 'text-red-600 dark:text-red-400'
                        : 'text-emerald-700 dark:text-emerald-400'
                    }`}
                  >
                    {formatINR(latestVariance)}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="px-3.5 sm:px-5 py-3 min-w-0">
                  <div className="text-[10px] sm:text-[11px] text-[#665F68] dark:text-[#9E97A1] truncate">
                    Barcode Bills
                  </div>
                  <div className="text-xs sm:text-sm font-bold font-mono tabular-nums text-[#18161A] dark:text-white mt-0.5 truncate">
                    {barcodeRate}% ({barcodeBills}/{totalBills})
                  </div>
                </div>
                <div className="px-3.5 sm:px-5 py-3 min-w-0">
                  <div className="text-[10px] sm:text-[11px] text-[#665F68] dark:text-[#9E97A1] truncate">
                    KSBCL Inward
                  </div>
                  <div className="text-xs sm:text-sm font-bold font-mono tabular-nums text-[#18161A] dark:text-white mt-0.5 truncate">
                    {formatINR(purchaseTotal)}
                  </div>
                </div>
                <div className="px-3.5 sm:px-5 py-3 min-w-0">
                  <div className="text-[10px] sm:text-[11px] text-[#665F68] dark:text-[#9E97A1] truncate">
                    Credit Ledger
                  </div>
                  <div className="text-xs sm:text-sm font-bold font-mono tabular-nums text-wine-700 dark:text-[#F09BB2] mt-0.5 truncate">
                    {formatINR(creditTotal)}
                  </div>
                </div>
              </>
            )}
          </div>
        </Surface>
      </div>

      {/* Business-Type Specific Operational Intelligence Row */}
      {isBar ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-5">
          {/* Live Floor Status Matrix */}
          {activeBusiness.enabledModules.includes('table_management') && (
            <Surface className="xl:col-span-5 flex flex-col justify-between overflow-hidden">
              <SurfaceHeader
                title="Live Floor Table Status"
                subtitle={`${occupiedTables.length}/${bizTables.length} active${reservedTables.length > 0 ? ` · ${reservedTables.length} reserved` : ''} · Running ${formatINR(runningTableValue)}`}
                right={
                  <button
                    type="button"
                    onClick={() => setPortal('staff')}
                    className="text-xs font-semibold text-wine-700 dark:text-[#F09BB2] hover:underline whitespace-nowrap"
                  >
                    Open Floor
                  </button>
                }
              />

              <div className="p-4 sm:p-5 flex-1">
                <div className="grid grid-cols-4 gap-2">
                  {bizTables.map((t) => {
                    const total = t.currentCart.reduce((s, i) => s + i.unitPrice * i.qty, 0);
                    const isRunningBill =
                      t.currentCart.length > 0 && (t.kotsSent.length > 0 || t.status === 'billed');
                    const isOccupied =
                      !isRunningBill && (t.currentCart.length > 0 || t.status === 'occupied');
                    const isReserved = !isRunningBill && !isOccupied && t.status === 'reserved';

                    const tileClasses = isRunningBill
                      ? 'border-wine-700/50 dark:border-[#D16281]/60 bg-[#FBF3F5] dark:bg-[#2A151E]'
                      : isOccupied
                      ? 'border-amber-500/50 dark:border-amber-500/45 bg-amber-50/75 dark:bg-amber-950/30'
                      : isReserved
                      ? 'border-indigo-500/45 dark:border-indigo-400/45 bg-indigo-50/70 dark:bg-indigo-950/30'
                      : 'border-[#E6E3DE] dark:border-[#2A2630] bg-[#FAF9F7] dark:bg-[#131216]';

                    const statusSub = isRunningBill
                      ? formatINR(total)
                      : isOccupied
                      ? total > 0
                        ? formatINR(total)
                        : 'Seated'
                      : isReserved
                      ? 'Reserved'
                      : 'Available';

                    const statusTextClass = isRunningBill
                      ? 'text-wine-700 dark:text-[#F09BB2] font-semibold'
                      : isOccupied
                      ? 'text-amber-700 dark:text-amber-300 font-medium'
                      : isReserved
                      ? 'text-indigo-700 dark:text-indigo-300 font-medium'
                      : 'text-emerald-700 dark:text-emerald-400';

                    return (
                      <div
                        key={t.id}
                        className={`p-2.5 rounded-md border text-left min-w-0 ${tileClasses}`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold font-mono text-[#18161A] dark:text-white truncate">
                            {t.name}
                          </span>
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-mono text-[#6E6770] dark:text-[#98919B]">
                            <Users className="w-2.5 h-2.5" />
                            {t.seats}
                          </span>
                        </div>
                        <div className={`text-[10px] mt-1 tabular-nums truncate ${statusTextClass}`}>
                          {statusSub}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="px-4 sm:px-5 py-2.5 border-t border-[#ECE9E4] dark:border-[#26232B] bg-[#FAF9F7] dark:bg-[#131216] flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#665F68] dark:text-[#9E97A1]">
                <StatusIndicator label="Available" tone="success" />
                <StatusIndicator label="Occupied" tone="warning" />
                <StatusIndicator label="Running Bill" tone="brand" />
                <StatusIndicator label="Reserved" tone="info" />
              </div>
            </Surface>
          )}

          {/* Beverage vs Food + Peg Pour Analytics */}
          <Surface className="xl:col-span-4 flex flex-col justify-between overflow-hidden">
            <SurfaceHeader
              title="Beverage, Food & Peg Analytics"
              subtitle="Category share and spirit pour velocity"
            />
            <div className="p-4 sm:p-5 space-y-4 flex-1">
              {/* Proportional Bar instead of nested boxes */}
              <div className="space-y-2">
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <div>
                    <span className="text-[#5E5860] dark:text-[#A49EA7]">Beverage </span>
                    <span className="font-mono tabular-nums font-bold text-[#18161A] dark:text-white">
                      {formatINR(bevSales)}
                    </span>
                    <span className="text-[11px] text-[#6E6770] dark:text-[#98919B] ml-1">
                      ({bevPct}%)
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[#5E5860] dark:text-[#A49EA7]">Food </span>
                    <span className="font-mono tabular-nums font-bold text-[#18161A] dark:text-white">
                      {formatINR(foodSales)}
                    </span>
                  </div>
                </div>
                <div className="h-2 rounded-full bg-[#ECEAE6] dark:bg-[#25222B] overflow-hidden flex">
                  <div style={{ width: `${bevPct}%` }} className="bg-wine-700 dark:bg-wine-500 h-full" />
                  <div style={{ width: `${foodPct}%` }} className="bg-amber-600 dark:bg-amber-500 h-full" />
                </div>
              </div>

              {/* Peg Pour Velocity Bars */}
              <div className="pt-3 border-t border-[#ECE9E4] dark:border-[#26232B] space-y-2.5">
                {pegSalesBreakdown.map((p) => {
                  const pct = Math.round((p.qty / maxPegQty) * 100);
                  return (
                    <div key={p.label} className="space-y-1 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-[#3A353D] dark:text-[#D5CFD8] font-medium">
                          {p.label}
                        </span>
                        <span className="font-mono tabular-nums font-semibold text-[#18161A] dark:text-white">
                          {p.qty} pours
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#F0EDE8] dark:bg-[#232028] overflow-hidden">
                        <div
                          style={{ width: `${Math.max(pct, p.qty > 0 ? 8 : 0)}%` }}
                          className="h-full bg-wine-700/80 dark:bg-wine-400/80 rounded-full"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </Surface>

          {/* Shift Performance & Stock Variance */}
          <Surface className="md:col-span-2 xl:col-span-3 flex flex-col justify-between overflow-hidden">
            <SurfaceHeader
              title="Shift Performance"
              subtitle="Active cashiers & latest ml variance"
            />
            <div className="divide-y divide-[#F0EDE8] dark:divide-[#242129] flex-1">
              {bizShifts.slice(0, 2).map((sh) => (
                <div key={sh.id} className="px-4 sm:px-5 py-3.5 text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#18161A] dark:text-white">
                      {sh.staffName}
                    </span>
                    <StatusIndicator
                      label={sh.status === 'open' ? 'Open' : 'Closed'}
                      tone={sh.status === 'open' ? 'success' : 'neutral'}
                    />
                  </div>
                  <div className="text-[11px] font-mono tabular-nums text-[#665F68] dark:text-[#9E97A1]">
                    {sh.totalBills} bills · Cash {formatINR(sh.cashSales)}
                  </div>
                  <div className="text-[11px] font-mono tabular-nums text-[#665F68] dark:text-[#9E97A1]">
                    UPI {formatINR(sh.upiSales)} · Card {formatINR(sh.cardSales)}
                  </div>
                </div>
              ))}
            </div>
            <div className="px-4 sm:px-5 py-3 border-t border-[#ECE9E4] dark:border-[#26232B] bg-[#FAF9F7] dark:bg-[#131216] flex items-center justify-between text-xs">
              <span className="text-[#5E5860] dark:text-[#A49EA7]">Latest Stock Variance</span>
              <span
                className={`font-mono tabular-nums font-bold ${
                  latestVariance < 0
                    ? 'text-red-600 dark:text-red-400'
                    : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                {formatINR(latestVariance)}
              </span>
            </div>
          </Surface>
        </div>
      ) : (
        /* Liquor Shop Operational Intelligence Row */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-5">
          <Surface className="xl:col-span-4 overflow-hidden">
            <SurfaceHeader
              title="Bottle-Size Sales Velocity"
              subtitle="Bottles sold today by volume SKU"
            />
            <div className="p-4 sm:p-5">
              <MetricBarChart
                labels={bottleSizes.map((b) => b.label)}
                datasets={[{ label: 'Bottles Sold', data: bottleSizes.map((b) => b.sold) }]}
                currencyPrefix={false}
                height={180}
              />
            </div>
          </Surface>

          <Surface className="xl:col-span-4 overflow-hidden">
            <SurfaceHeader
              title="Brand-Wise Sales Leaders"
              subtitle="Top performing liquor brands today"
            />
            <div className="p-4 sm:p-5 space-y-3">
              {topBrands.map(([brand, rev]) => {
                const widthPct = Math.round((rev / topBrandMax) * 100);
                return (
                  <div key={brand} className="space-y-1 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#18161A] dark:text-white truncate">
                        {brand}
                      </span>
                      <span className="font-mono tabular-nums font-semibold shrink-0">
                        {formatINR(rev)}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#F0EDE8] dark:bg-[#232028] overflow-hidden">
                      <div
                        style={{ width: `${widthPct}%` }}
                        className="h-full bg-wine-700 dark:bg-wine-500 rounded-full"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </Surface>

          <Surface className="md:col-span-2 xl:col-span-4 flex flex-col justify-between overflow-hidden">
            <SurfaceHeader
              title="Retail Counter & Reorder Watch"
              subtitle="Barcode throughput and low-stock SKUs"
            />
            <div className="p-4 sm:p-5 space-y-3 text-xs flex-1">
              <div className="flex items-center justify-between">
                <span className="text-[#5E5860] dark:text-[#A49EA7]">Barcode-Scanned Bills</span>
                <span className="font-mono tabular-nums font-semibold">
                  {barcodeBills}/{totalBills} ({barcodeRate}%)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5E5860] dark:text-[#A49EA7]">Recent KSBCL Purchases</span>
                <span className="font-mono tabular-nums font-semibold">
                  {formatINR(purchaseTotal)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5E5860] dark:text-[#A49EA7]">Credit Sales Today</span>
                <span className="font-mono tabular-nums font-semibold">
                  {formatINR(creditTotal)}
                </span>
              </div>
            </div>
            <div className="px-4 sm:px-5 py-3 border-t border-[#ECE9E4] dark:border-[#26232B] bg-[#FAF9F7] dark:bg-[#131216]">
              <div className="text-[11px] font-semibold text-amber-700 dark:text-amber-400 mb-1">
                Low-Stock Brands
              </div>
              <div className="text-xs text-[#4B454E] dark:text-[#C5BFC8] leading-relaxed">
                {lowStockProducts.length > 0
                  ? lowStockProducts.map((p) => `${p.brand} (${p.stockQty})`).join(' · ')
                  : 'No brands below reorder level.'}
              </div>
            </div>
          </Surface>
        </div>
      )}

      {/* Charts Row: 8-Col Sales Trend + 4-Col Payment Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Surface className="lg:col-span-8 overflow-hidden">
          <SurfaceHeader
            title="Sales Trend"
            subtitle={chartRange === 'daily' ? 'Hourly sales distribution today' : 'Last 7 days revenue (INR)'}
            right={
              <SegmentedControl<'daily' | 'weekly'>
                value={chartRange}
                onChange={setChartRange}
                options={[
                  { value: 'daily', label: 'Daily' },
                  { value: 'weekly', label: 'Weekly' },
                ]}
              />
            }
          />
          <div className="p-4 sm:p-5">
            <RevenueLineChart
              labels={salesChartLabels}
              datasets={[{ label: 'Sales (₹)', data: salesChartData }]}
              height={220}
              xAxisLabel={chartRange === 'daily' ? 'Time of Day' : 'Day of Week'}
              yAxisLabel="Sales (INR)"
            />
          </div>
        </Surface>

        <Surface className="lg:col-span-4 flex flex-col overflow-hidden">
          <SurfaceHeader
            title="Payment Breakdown"
            subtitle={`Cash · UPI · Card${creditTotal > 0 ? ' · Credit' : ''}`}
          />
          <div className="p-4 sm:p-5 flex-1 flex items-center justify-center">
            <BreakdownDoughnutChart
              labels={creditTotal > 0 ? ['Cash', 'UPI', 'Card', 'Credit'] : ['Cash', 'UPI', 'Card']}
              values={
                creditTotal > 0
                  ? [cashTotal, upiTotal, cardTotal, creditTotal]
                  : [cashTotal, upiTotal, cardTotal]
              }
              height={210}
              centerValue={formatINR(totalCollections + creditTotal)}
              centerLabel="Settled"
            />
          </div>
        </Surface>
      </div>

      {/* Bottom Row: Best Sellers & Recent Transactions Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <Surface className="lg:col-span-4 overflow-hidden">
          <SurfaceHeader
            title="Best-Selling Products"
            right={
              <button
                type="button"
                onClick={() => onNavigate('products')}
                className="text-xs font-semibold text-wine-700 dark:text-[#F09BB2] hover:underline"
              >
                Catalogue
              </button>
            }
          />
          <div className="divide-y divide-[#F0EDE8] dark:divide-[#242129] text-xs">
            {bestSellers.map((item, idx) => (
              <div key={item.name} className="px-4 sm:px-5 py-2.5 flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-[11px] font-mono tabular-nums text-[#8A838C] w-4 shrink-0">
                    0{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="font-semibold text-[#18161A] dark:text-white truncate">
                      {item.name}
                    </div>
                    <div className="text-[11px] text-[#6E6770] dark:text-[#98919B] truncate">
                      {item.brand} · {item.qty} sold
                    </div>
                  </div>
                </div>
                <span className="font-mono tabular-nums font-semibold shrink-0">
                  {formatINR(item.revenue)}
                </span>
              </div>
            ))}
          </div>

          {lowStockProducts.length > 0 && (
            <div className="px-4 sm:px-5 py-3.5 border-t border-[#ECE9E4] dark:border-[#26232B] bg-[#FAF9F7] dark:bg-[#131216]">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400 mb-2">
                <AlertTriangle className="w-3.5 h-3.5" />
                Reorder Attention
              </div>
              <div className="space-y-1.5 text-xs">
                {lowStockProducts.slice(0, 3).map((p) => (
                  <div key={p.id} className="flex justify-between gap-2">
                    <span className="truncate text-[#4B454E] dark:text-[#C5BFC8]">{p.name}</span>
                    <span className="font-mono tabular-nums font-semibold text-red-600 dark:text-red-400 shrink-0">
                      {p.stockQty} left
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Surface>

        <Surface className="lg:col-span-8 overflow-hidden">
          <SurfaceHeader
            title="Recent Transactions"
            subtitle="Completed shift bills with instant 80mm receipt view"
            right={
              <button
                type="button"
                onClick={() => onNavigate('billing-history')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-wine-700 dark:text-[#F09BB2] hover:underline whitespace-nowrap"
              >
                All Bills
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            }
          />
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#ECE9E4] dark:border-[#26232B] bg-[#FAF9F7] dark:bg-[#131216] text-[11px] font-semibold text-[#665F68] dark:text-[#9E97A1]">
                  <th className="py-2.5 px-4">Bill No</th>
                  <th className="py-2.5 px-3 hidden sm:table-cell">Time & Staff</th>
                  <th className="py-2.5 px-3 hidden md:table-cell">{isBar ? 'Table' : 'Source'}</th>
                  <th className="py-2.5 px-3">Mode</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                  <th className="py-2.5 px-4 text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EDE8] dark:divide-[#242129] text-xs">
                {bizBills.slice(0, 6).map((b) => (
                  <tr key={b.id} className="hover:bg-[#FAF8F6] dark:hover:bg-[#1C1A21] transition-colors">
                    <td className="py-2.5 px-4">
                      <div className="font-mono font-semibold text-[#18161A] dark:text-white whitespace-nowrap">
                        {b.billNumber}
                      </div>
                      <div className="sm:hidden text-[10px] text-[#6E6770] dark:text-[#98919B]">
                        {formatTimeShort(b.createdAt)} · {b.tableName || b.billingSource}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 hidden sm:table-cell">
                      <div>{formatTimeShort(b.createdAt)}</div>
                      <div className="text-[11px] text-[#6E6770] dark:text-[#98919B]">{b.staffName}</div>
                    </td>
                    <td className="py-2.5 px-3 capitalize hidden md:table-cell">
                      {b.tableName || b.billingSource}
                    </td>
                    <td className="py-2.5 px-3 uppercase font-mono text-[11px] font-semibold text-[#4B454E] dark:text-[#C5BFC8]">
                      {b.paymentMethod}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold whitespace-nowrap">
                      {formatINR(b.totalAmount)}
                    </td>
                    <td className="py-2.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setPreviewBill(b)}
                        className="text-wine-700 dark:text-[#F09BB2] hover:underline font-semibold"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Surface>
      </div>

      <ReceiptModal
        bill={previewBill}
        business={activeBusiness}
        onClose={() => setPreviewBill(null)}
      />
    </div>
  );
};
