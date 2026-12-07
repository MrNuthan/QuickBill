import React, { useState } from 'react';
import { Download, RotateCcw, Send } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CustomisationRequest, SupportTicket } from '../../types';
import { exportRowsToCsv, formatINR, formatIndianDate, formatIndianDateTime } from '../../utils/format';
import { MetricBarChart } from '../../components/common/Charts';
import { ConfirmDialog } from '../../components/common/Modal';
import {
  MetricLedger,
  PageHeader,
  Surface,
  SurfaceHeader,
} from '../../components/common/DesignSystem';

export const CustomisationRequestsPage: React.FC = () => {
  const { customisationRequests, updateCustomisationRequest } = useApp();
  const [statusFilter, setStatusFilter] = useState<'all' | CustomisationRequest['status']>('all');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [costDraft, setCostDraft] = useState('');

  const filtered = customisationRequests.filter(
    (r) => statusFilter === 'all' || r.status === statusFilter
  );

  const openNoteEditor = (req: CustomisationRequest) => {
    setEditingNoteId(req.id);
    setNoteDraft(req.adminNotes || '');
    setCostDraft(req.estimatedCost ? String(req.estimatedCost) : '');
  };

  const saveNotes = (id: string) => {
    updateCustomisationRequest(id, {
      adminNotes: noteDraft,
      estimatedCost: costDraft ? Number(costDraft) : undefined,
    });
    setEditingNoteId(null);
  };

  return (
    <div className="space-y-5 min-w-0">
      <PageHeader
        title="Customisation Requests"
        description="Review bespoke POS and reporting requests submitted by Bar and Liquor Shop owners."
        actions={
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | CustomisationRequest['status'])}
            className="qb-input px-3 py-2 text-xs min-h-[36px]"
          >
            <option value="all">All Requests ({customisationRequests.length})</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="in_development">In Development</option>
            <option value="completed">Completed</option>
            <option value="rejected">Rejected</option>
          </select>
        }
      />

      <div className="space-y-3.5">
        {filtered.map((req) => (
          <Surface key={req.id} className="p-4 sm:p-5 space-y-3">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#1C1719] dark:text-[#F4EFF1] font-display">
                  {req.title}
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#75676C] dark:text-[#9A8D93] mt-1">
                  <span className="font-medium text-[#352C2F] dark:text-[#DDD4D8]">{req.businessName}</span>
                  <span>·</span>
                  <span>{req.businessType === 'bar' ? 'Bar / Pub' : 'Liquor Shop'}</span>
                  <span>·</span>
                  <span>Priority: <strong className="capitalize">{req.priority}</strong></span>
                  <span>·</span>
                  <span>Requested {formatIndianDate(req.requestedAt)}</span>
                  {req.estimatedCost && (
                    <>
                      <span>·</span>
                      <span className="font-mono tabular-nums font-medium text-[#1C1719] dark:text-white">
                        Quote: {formatINR(req.estimatedCost)}
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <select
                  value={req.status}
                  onChange={(e) =>
                    updateCustomisationRequest(req.id, {
                      status: e.target.value as CustomisationRequest['status'],
                    })
                  }
                  className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
                >
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="in_development">In Development</option>
                  <option value="completed">Completed</option>
                  <option value="rejected">Rejected</option>
                </select>
                <button
                  type="button"
                  onClick={() => openNoteEditor(req)}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[#DDD5D8] dark:border-[#322B34] hover:bg-[#F3ECEE] dark:hover:bg-[#231E25]"
                >
                  Quote / Notes
                </button>
              </div>
            </div>

            <p className="text-xs text-[#4F4348] dark:text-[#C5B9BE] leading-relaxed">
              {req.description}
            </p>

            {req.adminNotes && editingNoteId !== req.id && (
              <div className="pt-2.5 border-t border-[#F0EAEB] dark:border-[#241F26] text-xs text-[#6B5E63] dark:text-[#A3969B]">
                <strong className="text-[#1C1719] dark:text-[#F4EFF1]">Engineering Note:</strong> {req.adminNotes}
              </div>
            )}

            {editingNoteId === req.id && (
              <div className="pt-3 border-t border-[#EFE9EB] dark:border-[#262128] grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="sm:col-span-3">
                  <input
                    type="text"
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    placeholder="Add engineering delivery notes for customer..."
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
                  />
                </div>
                <input
                  type="number"
                  value={costDraft}
                  onChange={(e) => setCostDraft(e.target.value)}
                  placeholder="Quote ₹"
                  className="px-3 py-2 text-xs font-mono rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
                />
                <div className="sm:col-span-4 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingNoteId(null)}
                    className="px-3 py-1.5 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => saveNotes(req.id)}
                    className="px-3.5 py-1.5 text-xs font-medium rounded-lg bg-wine-700 text-white hover:bg-wine-800"
                  >
                    Save Update
                  </button>
                </div>
              </div>
            )}
          </Surface>
        ))}
      </div>
    </div>
  );
};

export const CustomerSupportPage: React.FC = () => {
  const { supportTickets, replySupportTicket, updateSupportTicketStatus } = useApp();
  const [selectedId, setSelectedId] = useState<string>(supportTickets[0]?.id || '');
  const [replyText, setReplyText] = useState('');

  const selected = supportTickets.find((t) => t.id === selectedId) || supportTickets[0];

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !replyText.trim()) return;
    replySupportTicket(selected.id, replyText.trim(), 'admin', 'QuickBill Support Desk');
    setReplyText('');
  };

  return (
    <div className="space-y-5 min-w-0">
      <PageHeader
        title="Customer Support Desk"
        description="Respond to hardware, barcode, printer, and billing support requests from subscribed stores."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Ticket List */}
        <Surface className="overflow-hidden divide-y divide-[#F0EDE8] dark:divide-[#242129]">
          {supportTickets.map((tkt) => (
            <button
              key={tkt.id}
              type="button"
              onClick={() => setSelectedId(tkt.id)}
              className={`w-full text-left p-4 transition-colors ${
                selected?.id === tkt.id
                  ? 'bg-[#FDF3F5] dark:bg-[#28161E]'
                  : 'hover:bg-[#FAF6F7] dark:hover:bg-[#1C181F]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                <span className="font-semibold text-wine-700 dark:text-[#E88FA6]">{tkt.ticketNo}</span>
                <span className="capitalize text-[#75676C] dark:text-[#9A8D93]">
                  {tkt.status.replace('_', ' ')}
                </span>
              </div>
              <div className="text-xs font-semibold text-[#1C1719] dark:text-[#F4EFF1] mt-1">
                {tkt.subject}
              </div>
              <div className="text-[11px] text-[#75676C] dark:text-[#9A8D93] mt-1">
                {tkt.businessName} · {tkt.category}
              </div>
            </button>
          ))}
        </Surface>

        {/* Active Ticket Thread */}
        {selected && (
          <Surface className="lg:col-span-2 flex flex-col min-h-[420px]">
            <div className="px-5 py-4 border-b border-[#EAE4E6] dark:border-[#262128] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold font-display">{selected.subject}</h2>
                <div className="text-xs text-[#75676C] dark:text-[#9A8D93] mt-0.5">
                  {selected.businessName} · {selected.ticketNo} · Priority: {selected.priority}
                </div>
              </div>
              <select
                value={selected.status}
                onChange={(e) =>
                  updateSupportTicketStatus(selected.id, e.target.value as SupportTicket['status'])
                }
                className="px-2.5 py-1.5 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
              >
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>

            <div className="flex-1 p-5 space-y-4 overflow-y-auto">
              {selected.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`max-w-[85%] rounded-xl p-3.5 text-xs ${
                    msg.sender === 'admin'
                      ? 'ml-auto bg-[#FDF3F5] dark:bg-[#2B1720] border border-wine-700/20 dark:border-[#D86485]/25'
                      : 'bg-[#F6F2F3] dark:bg-[#201C23] border border-[#E8E1E3] dark:border-[#2C2630]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4 mb-1">
                    <span className="font-semibold">{msg.author}</span>
                    <span className="text-[10px] text-[#7B6D73] dark:text-[#96898F] font-mono">
                      {formatIndianDateTime(msg.timestamp)}
                    </span>
                  </div>
                  <p className="text-[#352C2F] dark:text-[#DDD4D8] leading-relaxed">{msg.text}</p>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleSend}
              className="p-4 border-t border-[#EAE4E6] dark:border-[#262128] flex gap-2.5"
            >
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write a support response..."
                className="flex-1 px-3 py-2 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-wine-700 hover:bg-wine-800 dark:bg-wine-600 text-white"
              >
                <Send className="w-3.5 h-3.5" />
                Reply
              </button>
            </form>
          </Surface>
        )}
      </div>
    </div>
  );
};

export const PlatformReportsPage: React.FC = () => {
  const { businesses, bills } = useApp();

  const barMrr = businesses
    .filter((b) => b.type === 'bar' && b.status === 'active')
    .reduce((s, b) => s + b.monthlyFee, 0);
  const liqMrr = businesses
    .filter((b) => b.type === 'liquor_shop' && b.status === 'active')
    .reduce((s, b) => s + b.monthlyFee, 0);
  const gmvTotal = bills
    .filter((b) => b.status === 'completed')
    .reduce((s, b) => s + b.totalAmount, 0);

  const exportPlatformCsv = () => {
    exportRowsToCsv(
      'quickbill_platform_businesses_report.csv',
      ['Code', 'Business Name', 'Category', 'City', 'Owner', 'Plan', 'Monthly Fee (INR)', 'Status', 'Modules Enabled'],
      businesses.map((b) => [
        b.code,
        b.name,
        b.type === 'bar' ? 'Bar / Pub' : 'Liquor Shop',
        b.city,
        b.ownerName,
        b.planId,
        b.monthlyFee,
        b.status,
        b.enabledModules.length,
      ])
    );
  };

  return (
    <div className="space-y-5 min-w-0">
      <PageHeader
        title="Platform Reports"
        description="SaaS revenue attribution by business category and demo POS volume across tenants."
        actions={
          <button
            type="button"
            onClick={exportPlatformCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[36px] text-xs font-semibold rounded-md bg-wine-700 hover:bg-wine-800 dark:bg-wine-600 text-white whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        }
      />

      <MetricLedger
        items={[
          { label: 'Bar / Pub MRR', value: formatINR(barMrr), meta: 'Active CL-9 plans', tone: 'brand' },
          { label: 'Liquor Shop MRR', value: formatINR(liqMrr), meta: 'Active CL-2 plans' },
          { label: 'Demo Tenant Billing GMV', value: formatINR(gmvTotal), meta: 'Completed POS bills' },
        ]}
      />

      <Surface className="overflow-hidden">
        <SurfaceHeader
          title="MRR Comparison by Business Category"
          subtitle="Jul – Dec 2026 · Bar / Pub vs Liquor Shop recurring revenue"
        />
        <div className="p-4 sm:p-5">
          <MetricBarChart
            labels={['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']}
            datasets={[
              { label: 'Bar / Pub MRR (₹)', data: [8999, 8999, 13998, 13998, 13998, barMrr] },
              { label: 'Liquor Shop MRR (₹)', data: [2499, 4999, 4999, 7498, 4999, liqMrr] },
            ]}
            height={235}
          />
        </div>
      </Surface>
    </div>
  );
};

export const AdminSettingsPage: React.FC = () => {
  const { resetAllDemoData, notify } = useApp();
  const [companyName, setCompanyName] = useState('QuickBill Technologies Pvt. Ltd.');
  const [supportEmail, setSupportEmail] = useState('support@quickbillpos.in');
  const [adminName, setAdminName] = useState('Nuthan Kumar');
  const [apiBaseUrl, setApiBaseUrl] = useState('https://api.quickbillpos.in/v1 (Laravel REST Ready)');
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    notify('Platform admin settings saved.');
  };

  return (
    <div className="max-w-3xl space-y-5 min-w-0">
      <PageHeader
        title="Admin Profile & Settings"
        description="Configure QuickBill company identity, default India GST/INR locale, and demo environment controls."
      />

      <form onSubmit={handleSave} className="qb-surface p-5 sm:p-6 space-y-4">
        <h2 className="qb-section-title">Administrator & Company Profile</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1.5">Platform Admin Name</label>
            <input
              type="text"
              value={adminName}
              onChange={(e) => setAdminName(e.target.value)}
              className="qb-input w-full px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1.5">Company Legal Name</label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="qb-input w-full px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1.5">Support Desk Email</label>
            <input
              type="email"
              value={supportEmail}
              onChange={(e) => setSupportEmail(e.target.value)}
              className="qb-input w-full px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1.5">Future Backend API Endpoint</label>
            <input
              type="text"
              value={apiBaseUrl}
              onChange={(e) => setApiBaseUrl(e.target.value)}
              className="qb-input w-full px-3 py-2 text-xs font-mono"
            />
          </div>
        </div>
        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="px-4 py-2 text-xs font-semibold rounded-md bg-wine-700 hover:bg-wine-800 dark:bg-wine-600 text-white"
          >
            Save Settings
          </button>
        </div>
      </form>

      <Surface className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="qb-section-title">Reset Local Demo Environment</h3>
          <p className="text-xs text-[#665F68] dark:text-[#9E97A1] mt-1">
            Restore Royal Orchid Bar & Kitchen, Nandi Wines & Spirits, bills, stock, and module configs to initial seed data.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border border-red-300 dark:border-red-900 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Demo Data
        </button>
      </Surface>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={resetAllDemoData}
        title="Reset all demo data?"
        message="This will clear local browser changes and restore the default QuickBill Bar and Liquor Shop demo businesses."
        confirmLabel="Reset Data"
        destructive
      />
    </div>
  );
};
