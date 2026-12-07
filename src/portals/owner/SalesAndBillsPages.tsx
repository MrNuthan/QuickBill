import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Bill } from '../../types';
import { exportRowsToCsv, formatINR, formatIndianDateTime } from '../../utils/format';
import { MetricBarChart } from '../../components/common/Charts';
import { ReceiptModal } from '../../components/common/ReceiptModal';
import { Modal } from '../../components/common/Modal';
import {
  MetricLedger,
  PageHeader,
  SearchInput,
  StatusIndicator,
  Surface,
  SurfaceHeader,
} from '../../components/common/DesignSystem';

export const SalesOverviewPage: React.FC = () => {
  const { activeBusiness, bills } = useApp();
  const bizBills = bills.filter(
    (b) => b.businessId === activeBusiness.id && b.status === 'completed'
  );

  const totalSales = bizBills.reduce((s, b) => s + b.totalAmount, 0);
  const avgTicket = bizBills.length > 0 ? Math.round(totalSales / bizBills.length) : 0;
  const totalDiscount = bizBills.reduce((s, b) => s + b.discountAmount, 0);
  const totalTax = bizBills.reduce((s, b) => s + b.taxAmount, 0);

  const categoryMap = new Map<string, number>();
  bizBills.forEach((b) =>
    b.items.forEach((i) => {
      const key = i.itemKind.toUpperCase();
      categoryMap.set(key, (categoryMap.get(key) || 0) + i.unitPrice * i.qty);
    })
  );

  return (
    <div className="space-y-5 min-w-0">
      <PageHeader
        title="Sales Overview"
        description={`Item-category performance, average bill value, discounts, and GST totals for ${activeBusiness.name}.`}
      />

      <MetricLedger
        items={[
          { label: 'Net Revenue', value: formatINR(totalSales), meta: `${bizBills.length} settled bills`, tone: 'brand' },
          { label: 'Avg. Bill Value', value: formatINR(avgTicket), meta: 'Per completed invoice' },
          { label: 'Discounts Granted', value: formatINR(totalDiscount), meta: 'Staff & promo waivers' },
          { label: 'Tax / GST Collected', value: formatINR(totalTax), meta: `${activeBusiness.taxRate}% configured slab` },
        ]}
      />

      <Surface className="overflow-hidden">
        <SurfaceHeader
          title="Revenue by Item Category"
          subtitle="Completed sales attributed by SKU classification"
        />
        <div className="p-4 sm:p-5">
          <MetricBarChart
            labels={Array.from(categoryMap.keys())}
            datasets={[{ label: 'Sales (₹)', data: Array.from(categoryMap.values()) }]}
            height={235}
          />
        </div>
      </Surface>
    </div>
  );
};

export const BillingHistoryPage: React.FC = () => {
  const { activeBusiness, bills, cancelOrReturnBill } = useApp();
  const [search, setSearch] = useState('');
  const [modeFilter, setModeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [previewBill, setPreviewBill] = useState<Bill | null>(null);
  const [actionBill, setActionBill] = useState<Bill | null>(null);
  const [actionType, setActionType] = useState<'cancelled' | 'returned'>('cancelled');
  const [reason, setReason] = useState('');

  const bizBills = bills.filter((b) => b.businessId === activeBusiness.id);
  const filtered = bizBills.filter((b) => {
    const q = search.toLowerCase();
    const matchSearch =
      b.billNumber.toLowerCase().includes(q) ||
      b.staffName.toLowerCase().includes(q) ||
      (b.tableName || '').toLowerCase().includes(q) ||
      (b.customerName || '').toLowerCase().includes(q);
    const matchMode = modeFilter === 'all' || b.paymentMethod === modeFilter;
    const matchStatus = statusFilter === 'all' || b.status === statusFilter;
    return matchSearch && matchMode && matchStatus;
  });

  const submitCancel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionBill || !reason.trim()) return;
    cancelOrReturnBill(actionBill.id, actionType, reason.trim(), activeBusiness.ownerName);
    setActionBill(null);
    setReason('');
  };

  const handleExport = () => {
    exportRowsToCsv(
      `${activeBusiness.code}_billing_history.csv`,
      ['Bill No', 'Date', 'Staff', 'Table/Source', 'Payment', 'Subtotal', 'Tax', 'Total', 'Status'],
      filtered.map((b) => [
        b.billNumber,
        formatIndianDateTime(b.createdAt),
        b.staffName,
        b.tableName || b.billingSource,
        b.paymentMethod,
        b.subtotal,
        b.taxAmount,
        b.totalAmount,
        b.status,
      ])
    );
  };

  return (
    <div className="space-y-5 min-w-0">
      <PageHeader
        title="Billing History"
        description="Audit-compliant bill ledger. Completed bills use tracked return or cancellation workflows rather than permanent deletion."
        actions={
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[36px] text-xs font-medium rounded-md border border-[#DFDCD6] dark:border-[#2E2A35] bg-white dark:bg-[#161519] hover:bg-[#EFECE8] dark:hover:bg-[#232028] transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        }
      />

      <Surface className="p-3 sm:p-4 flex flex-col sm:flex-row flex-wrap gap-2.5 sm:gap-3">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search bill number, cashier, table..."
          className="flex-1"
        />
        <div className="grid grid-cols-2 sm:flex gap-2">
          <select
            value={modeFilter}
            onChange={(e) => setModeFilter(e.target.value)}
            className="qb-input px-2.5 py-2 text-xs min-h-[36px]"
          >
            <option value="all">All Modes</option>
            <option value="cash">Cash</option>
            <option value="upi">UPI</option>
            <option value="card">Card</option>
            <option value="split">Split</option>
            <option value="credit">Credit</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="qb-input px-2.5 py-2 text-xs min-h-[36px]"
          >
            <option value="all">All Statuses</option>
            <option value="completed">Completed</option>
            <option value="returned">Returned</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </Surface>

      <Surface className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5E2DC] dark:border-[#24222A] bg-[#FAF9F7] dark:bg-[#131216] text-[10px] font-semibold uppercase tracking-[0.07em] text-[#7A7571] dark:text-[#8E8A96]">
                <th className="py-2.5 px-3 sm:px-4">Bill No</th>
                <th className="py-2.5 px-3 sm:px-4 hidden md:table-cell">Date & Time</th>
                <th className="py-2.5 px-3 sm:px-4 hidden sm:table-cell">Cashier</th>
                <th className="py-2.5 px-3 sm:px-4 hidden lg:table-cell">Items</th>
                <th className="py-2.5 px-3 sm:px-4">Mode</th>
                <th className="py-2.5 px-3 sm:px-4">Status</th>
                <th className="py-2.5 px-3 sm:px-4 text-right">Total</th>
                <th className="py-2.5 px-3 sm:px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE7] dark:divide-[#211F27] text-xs">
              {filtered.map((bill) => (
                <tr key={bill.id} className="hover:bg-[#FAF8F5] dark:hover:bg-[#1B1920] transition-colors">
                  <td className="py-2.5 px-3 sm:px-4">
                    <div className="font-mono font-semibold whitespace-nowrap">{bill.billNumber}</div>
                    <div className="md:hidden text-[10px] text-[#7A7571] dark:text-[#8E8A96]">
                      {bill.staffName} {bill.tableName ? `· ${bill.tableName}` : ''}
                    </div>
                  </td>
                  <td className="py-2.5 px-3 sm:px-4 font-mono text-[11px] text-[#6B6662] dark:text-[#9893A0] hidden md:table-cell whitespace-nowrap">
                    {formatIndianDateTime(bill.createdAt)}
                  </td>
                  <td className="py-2.5 px-3 sm:px-4 hidden sm:table-cell">
                    <div className="font-medium">{bill.staffName}</div>
                    {bill.tableName && (
                      <div className="text-[11px] text-[#7A7571] dark:text-[#8E8A96]">
                        Table {bill.tableName}
                      </div>
                    )}
                  </td>
                  <td className="py-2.5 px-3 sm:px-4 tabular-nums hidden lg:table-cell text-[#6B6662] dark:text-[#9893A0]">
                    {bill.items.length} lines
                  </td>
                  <td className="py-2.5 px-3 sm:px-4 uppercase font-mono text-[11px] font-medium">
                    {bill.paymentMethod}
                  </td>
                  <td className="py-2.5 px-3 sm:px-4">
                    <StatusIndicator
                      tone={bill.status === 'completed' ? 'success' : 'danger'}
                      label={bill.status.charAt(0).toUpperCase() + bill.status.slice(1)}
                    />
                  </td>
                  <td className="py-2.5 px-3 sm:px-4 text-right font-mono tabular-nums font-semibold whitespace-nowrap">
                    {formatINR(bill.totalAmount)}
                  </td>
                  <td className="py-2.5 px-3 sm:px-4 text-right whitespace-nowrap space-x-2.5">
                    <button
                      type="button"
                      onClick={() => setPreviewBill(bill)}
                      className="text-wine-700 dark:text-[#E88FA6] hover:underline font-medium"
                    >
                      Receipt
                    </button>
                    {bill.status === 'completed' && (
                      <button
                        type="button"
                        onClick={() => {
                          setActionBill(bill);
                          setActionType('returned');
                        }}
                        className="text-[#6B6662] dark:text-[#9893A0] hover:text-red-600 dark:hover:text-red-400 font-medium"
                      >
                        Return
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Surface>

      <ReceiptModal
        bill={previewBill}
        business={activeBusiness}
        onClose={() => setPreviewBill(null)}
      />

      <Modal
        open={Boolean(actionBill)}
        onClose={() => setActionBill(null)}
        title={`Return / Cancel Bill ${actionBill?.billNumber || ''}`}
        subtitle="Completed bills remain in the audit log with reason and staff attribution."
        size="sm"
      >
        <form onSubmit={submitCancel} className="space-y-4">
          <div className="flex gap-2">
            {(['returned', 'cancelled'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setActionType(t)}
                className={`flex-1 py-2 text-xs font-medium rounded-lg border capitalize ${
                  actionType === t
                    ? 'border-wine-700 bg-[#FDF3F5] dark:bg-[#2A151E] text-wine-700 dark:text-[#F09BB2]'
                    : 'border-[#DDD5D8] dark:border-[#322B34]'
                }`}
              >
                Mark as {t}
              </button>
            ))}
          </div>
          <div>
            <label className="block text-xs font-medium mb-1.5">Audit Reason *</label>
            <textarea
              required
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g., Duplicate invoice entry or sealed bottle exchanged by customer"
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setActionBill(null)}
              className="px-3.5 py-2 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34]"
            >
              Close
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-red-600 hover:bg-red-700 text-white"
            >
              Confirm {actionType === 'returned' ? 'Return' : 'Cancellation'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
