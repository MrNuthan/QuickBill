import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Bill } from '../../types';
import { formatINR, formatIndianDateTime, formatTimeShort } from '../../utils/format';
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

export const StaffBillHistoryPage: React.FC<{ onlyReturnsMode?: boolean }> = ({
  onlyReturnsMode = false,
}) => {
  const { activeBusiness, activeStaff, bills, cancelOrReturnBill, notify } = useApp();
  const [search, setSearch] = useState('');
  const [previewBill, setPreviewBill] = useState<Bill | null>(null);
  const [returnTarget, setReturnTarget] = useState<Bill | null>(null);
  const [actionType, setActionType] = useState<'returned' | 'cancelled'>('returned');
  const [reason, setReason] = useState('');

  const canCancel = Boolean(activeStaff?.canCancelBill);
  const bizBills = bills.filter((b) => b.businessId === activeBusiness.id);
  const filtered = bizBills.filter((b) => {
    const matchQ =
      b.billNumber.toLowerCase().includes(search.toLowerCase()) ||
      (b.tableName || '').toLowerCase().includes(search.toLowerCase());
    if (onlyReturnsMode) return matchQ;
    return matchQ;
  });

  const handleReturn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnTarget || !reason.trim()) return;
    cancelOrReturnBill(returnTarget.id, actionType, reason.trim(), activeStaff?.name || 'Cashier');
    setReturnTarget(null);
    setReason('');
  };

  return (
    <div className="space-y-4 sm:space-y-5 min-w-0">
      <PageHeader
        title={onlyReturnsMode ? 'Returns & Bill Cancellation' : 'Recent Bill History'}
        description={
          onlyReturnsMode
            ? canCancel
              ? 'Your cashier account is authorized to process returns and cancellations with mandatory audit reason.'
              : 'Returns & cancellations are restricted for your role. Contact your Senior Cashier or Store Manager.'
            : 'Reprint thermal receipts and inspect completed shift bills.'
        }
      />

      <Surface className="p-3 sm:p-4">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search bill number or table..."
          className="max-w-md"
        />
      </Surface>

      <Surface className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5E2DC] dark:border-[#24222A] bg-[#FAF9F7] dark:bg-[#131216] text-[10px] font-semibold uppercase tracking-[0.07em] text-[#7A7571] dark:text-[#8E8A96]">
                <th className="py-2.5 px-3 sm:px-4">Bill No</th>
                <th className="py-2.5 px-3 sm:px-4 hidden sm:table-cell">Time</th>
                <th className="py-2.5 px-3 sm:px-4">Items</th>
                <th className="py-2.5 px-3 sm:px-4 hidden md:table-cell">Payment</th>
                <th className="py-2.5 px-3 sm:px-4 hidden sm:table-cell">Status</th>
                <th className="py-2.5 px-3 sm:px-4 text-right">Total</th>
                <th className="py-2.5 px-3 sm:px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE7] dark:divide-[#211F27] text-xs">
              {filtered.map((b) => (
                <tr key={b.id} className="hover:bg-[#FAF8F5] dark:hover:bg-[#1B1920] transition-colors">
                  <td className="py-2.5 px-3 sm:px-4">
                    <div className="font-mono font-semibold whitespace-nowrap">{b.billNumber}</div>
                    <div className="text-[11px] text-[#7A7571] dark:text-[#8E8A96] sm:hidden">
                      {formatTimeShort(b.createdAt)} ·{' '}
                      <span
                        className={
                          b.status === 'completed'
                            ? 'text-emerald-700 dark:text-emerald-400 capitalize'
                            : 'text-red-600 dark:text-red-400 capitalize'
                        }
                      >
                        {b.status}
                      </span>
                    </div>
                  </td>
                  <td className="py-2.5 px-3 sm:px-4 font-mono text-[11px] text-[#6B6662] dark:text-[#9893A0] hidden sm:table-cell whitespace-nowrap">
                    {formatTimeShort(b.createdAt)}
                  </td>
                  <td className="py-2.5 px-3 sm:px-4 tabular-nums whitespace-nowrap">
                    {b.items.length} items {b.tableName ? `· ${b.tableName}` : ''}
                  </td>
                  <td className="py-2.5 px-3 sm:px-4 uppercase font-mono text-[11px] font-medium hidden md:table-cell">
                    {b.paymentMethod}
                  </td>
                  <td className="py-2.5 px-3 sm:px-4 hidden sm:table-cell">
                    <StatusIndicator
                      tone={b.status === 'completed' ? 'success' : 'danger'}
                      label={b.status.charAt(0).toUpperCase() + b.status.slice(1)}
                    />
                  </td>
                  <td className="py-2.5 px-3 sm:px-4 text-right font-mono tabular-nums font-semibold whitespace-nowrap">
                    {formatINR(b.totalAmount)}
                  </td>
                  <td className="py-2.5 px-3 sm:px-4 text-right whitespace-nowrap space-x-2.5 sm:space-x-3">
                    <button
                      type="button"
                      onClick={() => setPreviewBill(b)}
                      className="text-wine-700 dark:text-[#E88FA6] hover:underline font-medium"
                    >
                      Receipt
                    </button>
                    {b.status === 'completed' && (
                      <button
                        type="button"
                        onClick={() => {
                          if (!canCancel) {
                            notify('Permission denied: Only authorized staff can return/cancel bills.', 'error');
                            return;
                          }
                          setReturnTarget(b);
                        }}
                        className="inline-flex items-center gap-1 text-[#6B6662] dark:text-[#9893A0] hover:text-red-600 dark:hover:text-red-400 font-medium"
                      >
                        {!canCancel && <Lock className="w-3 h-3" />}
                        <span className="hidden sm:inline">Return / Cancel</span>
                        <span className="sm:hidden">Return</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Surface>

      <ReceiptModal bill={previewBill} business={activeBusiness} onClose={() => setPreviewBill(null)} />

      <Modal
        open={Boolean(returnTarget)}
        onClose={() => setReturnTarget(null)}
        title={`Return / Cancel ${returnTarget?.billNumber || ''}`}
        size="sm"
      >
        <form onSubmit={handleReturn} className="space-y-4">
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
                {t}
              </button>
            ))}
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Reason *</label>
            <input
              type="text"
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g., Customer exchanged bottle / wrong entry"
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setReturnTarget(null)} className="px-3.5 py-2 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34]">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 text-xs font-semibold rounded-lg bg-red-600 text-white">
              Confirm
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export const CashDrawerPage: React.FC = () => {
  const { activeBusiness, activeStaff, shifts, addCashDrawerDrop, openShift } = useApp();
  const activeShift = shifts.find((s) => s.businessId === activeBusiness.id && s.status === 'open');
  const [dropType, setDropType] = useState<'in' | 'out'>('out');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [openingFloat, setOpeningFloat] = useState('10000');

  if (!activeShift) {
    return (
      <div className="max-w-md bg-white dark:bg-[#171519] border border-[#EAE4E6] dark:border-[#262128] rounded-xl p-6 space-y-4">
        <h1 className="text-lg font-bold font-display">Open Cash Drawer</h1>
        <p className="text-xs text-[#6B5E63] dark:text-[#A3969B]">
          No active shift drawer is open. Enter your opening cash float to begin counter operations.
        </p>
        <input
          type="number"
          value={openingFloat}
          onChange={(e) => setOpeningFloat(e.target.value)}
          className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
        />
        <button
          type="button"
          onClick={() =>
            openShift(
              activeBusiness.id,
              activeStaff?.id || 'staff-1',
              activeStaff?.name || 'Cashier',
              Number(openingFloat) || 0
            )
          }
          className="w-full py-2.5 text-xs font-semibold rounded-lg bg-wine-700 text-white"
        >
          Open Shift & Cash Drawer
        </button>
      </div>
    );
  }

  const handleDrop = (e: React.FormEvent) => {
    e.preventDefault();
    if (!Number(amount) || !reason.trim()) return;
    addCashDrawerDrop(activeShift.id, dropType, Number(amount), reason.trim());
    setAmount('');
    setReason('');
  };

  return (
    <div className="max-w-4xl space-y-5 min-w-0">
      <PageHeader
        title="Cash Drawer"
        description={`Live till balance for shift started ${formatIndianDateTime(activeShift.startedAt)}`}
      />

      <MetricLedger
        items={[
          { label: 'Opening Float', value: formatINR(activeShift.openingCash), meta: 'Shift start balance' },
          { label: 'Cash Sales Today', value: formatINR(activeShift.cashSales), meta: `${activeShift.totalBills} shift bills` },
          { label: 'Expected Drawer Cash', value: formatINR(activeShift.expectedCash), meta: 'After drops & payouts', tone: 'brand' },
        ]}
      />

      <Surface className="p-4 sm:p-5">
        <form
          onSubmit={handleDrop}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end"
        >
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7A7571] dark:text-[#8E8A96] mb-1.5">Entry Type</label>
            <select
              value={dropType}
              onChange={(e) => setDropType(e.target.value as 'in' | 'out')}
              className="qb-input w-full px-3 py-2 text-xs min-h-[38px]"
            >
              <option value="out">Pay Out / Cash Drop</option>
              <option value="in">Cash In / Add Change</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7A7571] dark:text-[#8E8A96] mb-1.5">Amount (₹)</label>
            <input
              type="number"
              min="1"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="qb-input w-full px-3 py-2 text-xs font-mono min-h-[38px]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7A7571] dark:text-[#8E8A96] mb-1.5">Reason</label>
            <input
              type="text"
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g., Safe drop / petty cash"
              className="qb-input w-full px-3 py-2 text-xs min-h-[38px]"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 min-h-[38px] text-xs font-semibold rounded-md bg-wine-700 hover:bg-wine-800 text-white transition-colors"
          >
            Record Movement
          </button>
        </form>
      </Surface>

      {activeShift.cashDrops.length > 0 && (
        <Surface className="overflow-hidden">
          <SurfaceHeader title="Cash Movements" subtitle="Recorded cash drops and float top-ups this shift" />
          <div className="divide-y divide-[#EFECE7] dark:divide-[#211F27]">
            {activeShift.cashDrops.map((d) => (
              <div key={d.id} className="px-4 sm:px-5 py-3 flex items-center justify-between text-xs">
                <div>
                  <span className="font-semibold capitalize">Cash {d.type}</span> · {d.reason}
                  <div className="text-[11px] text-[#7A7571] dark:text-[#8E8A96] font-mono">
                    {formatTimeShort(d.time)}
                  </div>
                </div>
                <span
                  className={`font-mono font-semibold tabular-nums ${
                    d.type === 'in'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {d.type === 'in' ? '+' : '-'}
                  {formatINR(d.amount)}
                </span>
              </div>
            ))}
          </div>
        </Surface>
      )}
    </div>
  );
};

export const ShiftManagementPage: React.FC = () => {
  const { activeBusiness, activeStaff, shifts, openShift, closeShift } = useApp();
  const bizShifts = shifts.filter((s) => s.businessId === activeBusiness.id);
  const activeShift = bizShifts.find((s) => s.status === 'open');
  const [closingCash, setClosingCash] = useState(String(activeShift?.expectedCash || 0));
  const [openingCash, setOpeningCash] = useState('10000');

  return (
    <div className="max-w-4xl space-y-5 min-w-0">
      <PageHeader
        title="Shift Management"
        description="Open or close counter shifts and reconcile drawer handover totals."
      />

      {activeShift ? (
        <Surface className="overflow-hidden">
          <SurfaceHeader
            title={`Active Shift — ${activeShift.staffName}`}
            subtitle={`Started ${formatIndianDateTime(activeShift.startedAt)}`}
            right={<StatusIndicator tone="success" label="Shift Open" />}
          />
          <div className="p-4 sm:p-5 space-y-4">
            <MetricLedger
              items={[
                { label: 'Bills Count', value: String(activeShift.totalBills) },
                { label: 'Cash Sales', value: formatINR(activeShift.cashSales) },
                { label: 'UPI Sales', value: formatINR(activeShift.upiSales) },
                { label: 'Card Sales', value: formatINR(activeShift.cardSales) },
              ]}
            />

            <div className="pt-3 border-t border-[#E5E2DC] dark:border-[#24222A] flex flex-col sm:flex-row sm:items-end gap-3">
              <div className="flex-1">
                <label className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7A7571] dark:text-[#8E8A96] mb-1.5">
                  Physical Closing Cash Count (Expected: {formatINR(activeShift.expectedCash)})
                </label>
                <input
                  type="number"
                  value={closingCash}
                  onChange={(e) => setClosingCash(e.target.value)}
                  className="qb-input w-full px-3 py-2 text-xs font-mono min-h-[38px]"
                />
              </div>
              <button
                type="button"
                onClick={() => closeShift(activeShift.id, Number(closingCash) || 0)}
                className="px-4 py-2 min-h-[38px] text-xs font-semibold rounded-md bg-wine-700 hover:bg-wine-800 text-white whitespace-nowrap transition-colors"
              >
                Close Shift & Handover
              </button>
            </div>
          </div>
        </Surface>
      ) : (
        <Surface className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-end gap-3">
          <div className="flex-1">
            <label className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7A7571] dark:text-[#8E8A96] mb-1.5">Opening Cash Float (₹)</label>
            <input
              type="number"
              value={openingCash}
              onChange={(e) => setOpeningCash(e.target.value)}
              className="qb-input w-full px-3 py-2 text-xs font-mono min-h-[38px]"
            />
          </div>
          <button
            type="button"
            onClick={() =>
              openShift(
                activeBusiness.id,
                activeStaff?.id || 'staff-1',
                activeStaff?.name || 'Cashier',
                Number(openingCash) || 0
              )
            }
            className="px-5 py-2 min-h-[38px] text-xs font-semibold rounded-md bg-wine-700 hover:bg-wine-800 text-white transition-colors"
          >
            Start New Shift
          </button>
        </Surface>
      )}

      <Surface className="overflow-hidden">
        <SurfaceHeader title="Shift Log" subtitle="Recent cashier shift openings and closing handovers" />
        <div className="divide-y divide-[#EFECE7] dark:divide-[#211F27] text-xs">
          {bizShifts.map((s) => (
            <div key={s.id} className="px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-semibold">{s.staffName}</span> ·{' '}
                <span className="font-mono text-[11px] text-[#7A7571] dark:text-[#8E8A96]">
                  {formatIndianDateTime(s.startedAt)}
                </span>
              </div>
              <div className="font-mono tabular-nums text-[#5B5653] dark:text-[#BDB8C4]">
                {s.totalBills} bills · Expected {formatINR(s.expectedCash)}
                {typeof s.closingCash === 'number' && ` · Counted ${formatINR(s.closingCash)}`}
              </div>
            </div>
          ))}
        </div>
      </Surface>
    </div>
  );
};
