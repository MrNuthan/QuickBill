import React, { useState } from 'react';
import { Download, Plus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MODULE_CATALOG } from '../../data/seedData';
import { ModuleKey } from '../../types';
import { exportRowsToCsv, formatINR, formatIndianDate } from '../../utils/format';
import { RevenueLineChart } from '../../components/common/Charts';
import {
  MetricLedger,
  PageHeader,
  StatusIndicator,
  Surface,
  SurfaceHeader,
} from '../../components/common/DesignSystem';

export const StockReconciliationPage: React.FC = () => {
  const { activeBusiness, products, reconciliations, addReconciliation } = useApp();
  const isBar = activeBusiness.type === 'bar';
  const bizProducts = products.filter((p) => p.businessId === activeBusiness.id);
  const bizRecons = reconciliations.filter((r) => r.businessId === activeBusiness.id);

  const [productId, setProductId] = useState(bizProducts[0]?.id || '');
  const [physicalQty, setPhysicalQty] = useState('');
  const [notes, setNotes] = useState('');

  const selectedProduct = bizProducts.find((p) => p.id === productId);
  const systemQty = selectedProduct
    ? isBar && selectedProduct.pegOptions
      ? selectedProduct.stockQty * 25 + Math.floor((selectedProduct.openStockMl || 0) / 30)
      : selectedProduct.stockQty
    : 0;

  const handleAudit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;
    const phys = Number(physicalQty);
    const variance = phys - systemQty;
    const unitVal = isBar && selectedProduct.pegOptions ? selectedProduct.price : selectedProduct.costPrice;
    addReconciliation({
      businessId: activeBusiness.id,
      date: new Date().toISOString().slice(0, 10),
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      unitLabel: isBar && selectedProduct.pegOptions ? '30ml pegs' : 'Bottles',
      systemQty,
      physicalQty: phys,
      variance,
      varianceValue: variance * unitVal,
      auditedBy: activeBusiness.ownerName,
      notes: notes.trim() || 'Routine audit',
    });
    setPhysicalQty('');
    setNotes('');
  };

  return (
    <div className="space-y-5 min-w-0">
      <PageHeader
        title="Stock Reconciliation"
        description={
          isBar
            ? 'Compare physical peg/bottle bar measurements against system stock to detect pour variance.'
            : 'Compare physical shelf bottle counts against system register to keep excise records accurate.'
        }
      />

      <Surface className="p-4 sm:p-5">
        <form
          onSubmit={handleAudit}
          className="grid grid-cols-1 md:grid-cols-5 gap-3.5 items-end"
        >
          <div className="md:col-span-2">
            <label className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7A7571] dark:text-[#8E8A96] mb-1.5">
              Product to Audit
            </label>
            <select
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className="qb-input w-full px-3 py-2 text-xs min-h-[38px]"
            >
              {bizProducts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7A7571] dark:text-[#8E8A96] mb-1.5">
              System ({isBar && selectedProduct?.pegOptions ? '30ml pegs' : 'Bottles'})
            </label>
            <input
              type="text"
              readOnly
              value={systemQty}
              className="w-full px-3 py-2 text-xs font-mono rounded-md border border-[#E5E2DC] dark:border-[#24222A] bg-[#F5F4F1] dark:bg-[#111014] min-h-[38px]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7A7571] dark:text-[#8E8A96] mb-1.5">
              Physical Count *
            </label>
            <input
              type="number"
              required
              value={physicalQty}
              onChange={(e) => setPhysicalQty(e.target.value)}
              placeholder={String(systemQty)}
              className="qb-input w-full px-3 py-2 text-xs font-mono min-h-[38px]"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 min-h-[38px] text-xs font-semibold rounded-md bg-wine-700 hover:bg-wine-800 dark:bg-wine-600 text-white transition-colors"
          >
            Log Audit
          </button>
          <div className="md:col-span-5">
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional audit remarks (e.g., spillage, broken seal, exact shelf match)..."
              className="qb-input w-full px-3 py-2 text-xs"
            />
          </div>
        </form>
      </Surface>

      <Surface className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5E2DC] dark:border-[#24222A] bg-[#FAF9F7] dark:bg-[#131216] text-[10px] font-semibold uppercase tracking-[0.07em] text-[#7A7571] dark:text-[#8E8A96]">
                <th className="py-2.5 px-3 sm:px-4">Date</th>
                <th className="py-2.5 px-3 sm:px-4">Product</th>
                <th className="py-2.5 px-3 sm:px-4 text-right">System</th>
                <th className="py-2.5 px-3 sm:px-4 text-right">Physical</th>
                <th className="py-2.5 px-3 sm:px-4 text-right">Variance</th>
                <th className="py-2.5 px-3 sm:px-4 text-right">Impact (₹)</th>
                <th className="py-2.5 px-3 sm:px-4 hidden md:table-cell">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE7] dark:divide-[#211F27] text-xs">
              {bizRecons.map((r) => (
                <tr key={r.id} className="hover:bg-[#FAF8F5] dark:hover:bg-[#1B1920] transition-colors">
                  <td className="py-2.5 px-3 sm:px-4 font-mono whitespace-nowrap">{formatIndianDate(r.date)}</td>
                  <td className="py-2.5 px-3 sm:px-4 font-semibold">{r.productName}</td>
                  <td className="py-2.5 px-3 sm:px-4 text-right font-mono tabular-nums whitespace-nowrap">
                    {r.systemQty} {r.unitLabel}
                  </td>
                  <td className="py-2.5 px-3 sm:px-4 text-right font-mono tabular-nums whitespace-nowrap">
                    {r.physicalQty} {r.unitLabel}
                  </td>
                  <td
                    className={`py-2.5 px-3 sm:px-4 text-right font-mono tabular-nums font-semibold ${
                      r.variance < 0
                        ? 'text-red-600 dark:text-red-400'
                        : r.variance > 0
                        ? 'text-amber-700 dark:text-amber-400'
                        : 'text-emerald-700 dark:text-emerald-400'
                    }`}
                  >
                    {r.variance > 0 ? `+${r.variance}` : r.variance}
                  </td>
                  <td className="py-2.5 px-3 sm:px-4 text-right font-mono tabular-nums whitespace-nowrap">
                    {formatINR(r.varianceValue)}
                  </td>
                  <td className="py-2.5 px-3 sm:px-4 text-[#6B6662] dark:text-[#9893A0] hidden md:table-cell">{r.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Surface>
    </div>
  );
};

export const OwnerReportsPage: React.FC = () => {
  const { activeBusiness, bills, expenses, purchases } = useApp();
  const bizBills = bills.filter((b) => b.businessId === activeBusiness.id && b.status === 'completed');
  const bizExpenses = expenses.filter((e) => e.businessId === activeBusiness.id);
  const bizPurchases = purchases.filter((p) => p.businessId === activeBusiness.id);

  const revenue = bizBills.reduce((s, b) => s + b.totalAmount, 0);
  const expenseSum = bizExpenses.reduce((s, e) => s + e.amount, 0);
  const purchaseSum = bizPurchases.reduce((s, p) => s + p.totalAmount, 0);
  const taxSum = bizBills.reduce((s, b) => s + b.taxAmount, 0);

  const exportSummary = () => {
    exportRowsToCsv(
      `${activeBusiness.code}_financial_summary.csv`,
      ['Metric', 'Amount (INR)'],
      [
        ['Completed Sales Revenue', revenue],
        ['GST / Tax Collected', taxSum],
        ['Stock Purchases', purchaseSum],
        ['Operating Expenses', expenseSum],
      ]
    );
  };

  return (
    <div className="space-y-5 min-w-0">
      <PageHeader
        title="Reports & Analytics"
        description="GST summaries, operating outflows, and weekly net cashflow trends."
        actions={
          <button
            type="button"
            onClick={exportSummary}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[36px] text-xs font-semibold rounded-md bg-wine-700 hover:bg-wine-800 dark:bg-wine-600 text-white whitespace-nowrap transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        }
      />

      <MetricLedger
        items={[
          { label: 'Sales Revenue', value: formatINR(revenue), meta: `${bizBills.length} settled bills`, tone: 'brand' },
          { label: 'Stock Purchases', value: formatINR(purchaseSum), meta: `${bizPurchases.length} invoices` },
          { label: 'Operating Expenses', value: formatINR(expenseSum), meta: `${bizExpenses.length} entries` },
          { label: 'Tax / GST Ledger', value: formatINR(taxSum), meta: `${activeBusiness.taxRate}% default slab` },
        ]}
      />

      <Surface className="overflow-hidden">
        <SurfaceHeader
          title="Weekly Sales vs Operating Cost"
          subtitle="Gross invoice inflow contrasted against stock purchases and expenses"
        />
        <div className="p-4 sm:p-5">
          <RevenueLineChart
            labels={['Week 1', 'Week 2', 'Week 3', 'Week 4']}
            datasets={[
              { label: 'Gross Sales (₹)', data: [248000, 276500, 294000, Math.max(revenue * 14, 312000)] },
              { label: 'Purchases & Expenses (₹)', data: [142000, 158000, 165000, 174000], fill: false },
            ]}
            height={235}
          />
        </div>
      </Surface>
    </div>
  );
};

export const BusinessSettingsPage: React.FC = () => {
  const { activeBusiness, updateBusiness, tables, addBarTable, notify } = useApp();
  const isBar = activeBusiness.type === 'bar';
  const bizTables = tables.filter((t) => t.businessId === activeBusiness.id);

  const [name, setName] = useState(activeBusiness.name);
  const [address, setAddress] = useState(activeBusiness.address);
  const [gstin, setGstin] = useState(activeBusiness.gstin);
  const [exciseLicense, setExciseLicense] = useState(activeBusiness.exciseLicense);
  const [taxRate, setTaxRate] = useState(String(activeBusiness.taxRate));
  const [receiptFooter, setReceiptFooter] = useState(activeBusiness.receiptFooter);

  // Add Bar Table state
  const [newTblName, setNewTblName] = useState('');
  const [newTblSection, setNewTblSection] = useState<'Main Hall' | 'AC Lounge' | 'Rooftop' | 'VIP Cabin'>('Rooftop');
  const [newTblSeats, setNewTblSeats] = useState('4');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateBusiness(activeBusiness.id, {
      name,
      address,
      gstin,
      exciseLicense,
      taxRate: Number(taxRate) || 0,
      receiptFooter,
    });
    notify('Business settings saved.');
  };

  const handleAddTable = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTblName.trim()) return;
    addBarTable({
      businessId: activeBusiness.id,
      name: newTblName.trim().toUpperCase(),
      section: newTblSection,
      seats: Number(newTblSeats) || 4,
    });
    setNewTblName('');
  };

  return (
    <div className="max-w-4xl space-y-5 min-w-0">
      <PageHeader
        title="Business Settings"
        description="Configure store details printed on receipts, tax slabs, floor layout, and active modules."
      />

      <Surface className="overflow-hidden">
        <SurfaceHeader
          title="Store & Receipt Configuration"
          subtitle="Printed on thermal 80mm invoices and excise audit headers"
        />
        <form onSubmit={handleSave} className="p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7A7571] dark:text-[#8E8A96] mb-1.5">Business Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="qb-input w-full px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7A7571] dark:text-[#8E8A96] mb-1.5">Default GST / Tax (%)</label>
              <input type="number" min="0" max="28" value={taxRate} onChange={(e) => setTaxRate(e.target.value)} className="qb-input w-full px-3 py-2 text-xs font-mono" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7A7571] dark:text-[#8E8A96] mb-1.5">Address</label>
              <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} className="qb-input w-full px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7A7571] dark:text-[#8E8A96] mb-1.5">GSTIN</label>
              <input type="text" value={gstin} onChange={(e) => setGstin(e.target.value)} className="qb-input w-full px-3 py-2 text-xs font-mono" />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7A7571] dark:text-[#8E8A96] mb-1.5">Excise License</label>
              <input type="text" value={exciseLicense} onChange={(e) => setExciseLicense(e.target.value)} className="qb-input w-full px-3 py-2 text-xs font-mono" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7A7571] dark:text-[#8E8A96] mb-1.5">Thermal Receipt Footer</label>
              <input type="text" value={receiptFooter} onChange={(e) => setReceiptFooter(e.target.value)} className="qb-input w-full px-3 py-2 text-xs" />
            </div>
          </div>
          <div className="flex justify-end pt-2">
            <button type="submit" className="px-4 py-2 min-h-[36px] text-xs font-semibold rounded-md bg-wine-700 hover:bg-wine-800 text-white transition-colors">
              Save Settings
            </button>
          </div>
        </form>
      </Surface>

      {isBar && activeBusiness.enabledModules.includes('table_management') && (
        <Surface className="overflow-hidden">
          <SurfaceHeader
            title={`Bar Floor Table Layout (${bizTables.length} tables)`}
            subtitle="Tables appear immediately on the Billing Staff POS floor strip"
          />
          <form onSubmit={handleAddTable} className="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="text"
              required
              value={newTblName}
              onChange={(e) => setNewTblName(e.target.value)}
              placeholder="Table code (e.g. R3)"
              className="qb-input px-3 py-2 text-xs font-mono"
            />
            <select
              value={newTblSection}
              onChange={(e) => setNewTblSection(e.target.value as typeof newTblSection)}
              className="qb-input px-3 py-2 text-xs"
            >
              <option value="Main Hall">Main Hall</option>
              <option value="AC Lounge">AC Lounge</option>
              <option value="Rooftop">Rooftop</option>
              <option value="VIP Cabin">VIP Cabin</option>
            </select>
            <input
              type="number"
              min="2"
              max="20"
              value={newTblSeats}
              onChange={(e) => setNewTblSeats(e.target.value)}
              placeholder="Seats"
              className="qb-input px-3 py-2 text-xs font-mono"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[38px] text-xs font-semibold rounded-md bg-wine-700 hover:bg-wine-800 text-white transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Table
            </button>
          </form>
        </Surface>
      )}

      <Surface className="overflow-hidden">
        <SurfaceHeader
          title={`Enabled QuickBill Modules (${activeBusiness.enabledModules.length})`}
          subtitle="Modules are provisioned by your QuickBill Platform Administrator"
        />
        <div className="p-4 sm:p-6 flex flex-wrap gap-x-3 gap-y-2 text-xs">
          {activeBusiness.enabledModules.map((k, idx) => {
            const def = MODULE_CATALOG.find((m) => m.key === k);
            return (
              <React.Fragment key={k}>
                <span className="font-medium text-[#17151A] dark:text-[#E5E2DC]">
                  {def?.name || k}
                </span>
                {idx < activeBusiness.enabledModules.length - 1 && (
                  <span className="text-[#BDB8B2] dark:text-[#433E4D]">·</span>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </Surface>
    </div>
  );
};

export const OwnerCustomisationRequestsPage: React.FC = () => {
  const { activeBusiness, customisationRequests, addCustomisationRequest } = useApp();
  const myRequests = customisationRequests.filter((r) => r.businessId === activeBusiness.id);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [moduleKey, setModuleKey] = useState<ModuleKey>('billing');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    addCustomisationRequest({
      businessId: activeBusiness.id,
      businessName: activeBusiness.name,
      businessType: activeBusiness.type,
      title: title.trim(),
      description: description.trim(),
      moduleKey,
      priority,
    });
    setTitle('');
    setDescription('');
  };

  return (
    <div className="max-w-4xl space-y-5 min-w-0">
      <PageHeader
        title="Customisation Requests"
        description="Request custom billing rules, excise report formats, or additional modules directly from QuickBill engineering."
      />

      <Surface className="overflow-hidden">
        <SurfaceHeader title="Submit New Request" subtitle="Reviewed by your dedicated QuickBill onboarding engineer" />
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="sm:col-span-3">
              <label className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7A7571] dark:text-[#8E8A96] mb-1.5">Feature / Customisation Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., WhatsApp PDF bill sharing or Excise Form-B export"
                className="qb-input w-full px-3 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7A7571] dark:text-[#8E8A96] mb-1.5">Related Module</label>
              <select
                value={moduleKey}
                onChange={(e) => setModuleKey(e.target.value as ModuleKey)}
                className="qb-input w-full px-3 py-2 text-xs"
              >
                {MODULE_CATALOG.map((m) => (
                  <option key={m.key} value={m.key}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7A7571] dark:text-[#8E8A96] mb-1.5">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')}
                className="qb-input w-full px-3 py-2 text-xs"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div className="sm:col-span-3">
              <label className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7A7571] dark:text-[#8E8A96] mb-1.5">Requirement Details *</label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe how your staff or manager should use this feature..."
                className="qb-input w-full px-3 py-2 text-xs"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 min-h-[36px] text-xs font-semibold rounded-md bg-wine-700 hover:bg-wine-800 text-white transition-colors"
            >
              Send to QuickBill Admin
            </button>
          </div>
        </form>
      </Surface>

      <Surface className="overflow-hidden">
        <SurfaceHeader title={`Your Submitted Requests (${myRequests.length})`} />
        <div className="divide-y divide-[#EFECE7] dark:divide-[#211F27]">
          {myRequests.map((req) => (
            <div key={req.id} className="px-4 sm:px-5 py-3.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#17151A] dark:text-[#F4F2F0]">{req.title}</span>
                <StatusIndicator
                  tone={
                    req.status === 'approved'
                      ? 'success'
                      : req.status === 'in_development'
                      ? 'info'
                      : req.status === 'rejected'
                      ? 'danger'
                      : 'warning'
                  }
                  label={req.status.replace('_', ' ')}
                />
              </div>
              <p className="text-xs text-[#6B6662] dark:text-[#9893A0]">{req.description}</p>
              {req.adminNotes && (
                <div className="text-xs text-[#17151A] dark:text-[#E5E2DC] pt-1">
                  <strong className="font-semibold">QuickBill Team:</strong> {req.adminNotes}
                </div>
              )}
            </div>
          ))}
        </div>
      </Surface>
    </div>
  );
};
