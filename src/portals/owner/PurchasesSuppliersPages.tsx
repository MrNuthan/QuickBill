import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatINR, formatIndianDate } from '../../utils/format';
import { Modal } from '../../components/common/Modal';
import { PageHeader, StatusIndicator, Surface } from '../../components/common/DesignSystem';

export const PurchaseManagementPage: React.FC = () => {
  const { activeBusiness, purchases, suppliers, products, addPurchaseOrder } = useApp();
  const bizPurchases = purchases.filter((p) => p.businessId === activeBusiness.id);
  const bizSuppliers = suppliers.filter((s) => s.businessId === activeBusiness.id);
  const bizProducts = products.filter((p) => p.businessId === activeBusiness.id);

  const [open, setOpen] = useState(false);
  const [invoiceNumber, setInvoiceNumber] = useState(`KSBCL/2026/${Math.floor(92000 + Math.random() * 7000)}`);
  const [supplierId, setSupplierId] = useState(bizSuppliers[0]?.id || '');
  const [productId, setProductId] = useState(bizProducts[0]?.id || '');
  const [qty, setQty] = useState('12');
  const [unitCost, setUnitCost] = useState(String(bizProducts[0]?.costPrice || 1000));
  const [paymentStatus, setPaymentStatus] = useState<'paid' | 'pending' | 'partial'>('paid');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const prod = bizProducts.find((p) => p.id === productId);
    const sup = bizSuppliers.find((s) => s.id === supplierId);
    if (!prod) return;
    const q = Number(qty) || 1;
    const cost = Number(unitCost) || prod.costPrice;
    addPurchaseOrder({
      invoiceNumber,
      businessId: activeBusiness.id,
      supplierId: sup?.id || 'sup-direct',
      supplierName: sup?.name || 'Direct Excise Depot',
      date: new Date().toISOString().slice(0, 10),
      items: [{ productId: prod.id, productName: prod.name, qty: q, unitCost: cost, total: q * cost }],
      totalAmount: q * cost,
      paymentStatus,
    });
    setOpen(false);
  };

  return (
    <div className="space-y-5 min-w-0">
      <PageHeader
        title="Purchase Management"
        description="Record KSBCL indents and distributor purchase invoices. Stock quantities increment automatically."
        actions={
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[38px] text-xs font-semibold rounded-md bg-wine-700 hover:bg-wine-800 dark:bg-wine-600 text-white shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            Record Purchase
          </button>
        }
      />

      <Surface className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#ECE9E4] dark:border-[#26232B] bg-[#FAF9F7] dark:bg-[#131216] text-[11px] font-semibold text-[#665F68] dark:text-[#9E97A1]">
                <th className="py-2.5 px-4">Invoice No</th>
                <th className="py-2.5 px-3 hidden sm:table-cell">Date</th>
                <th className="py-2.5 px-3">Supplier / Depot</th>
                <th className="py-2.5 px-3 hidden md:table-cell">Items Inward</th>
                <th className="py-2.5 px-3 hidden sm:table-cell">Status</th>
                <th className="py-2.5 px-4 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EDE8] dark:divide-[#242129] text-xs">
              {bizPurchases.map((po) => (
                <tr key={po.id} className="hover:bg-[#FAF8F6] dark:hover:bg-[#1C1A21] transition-colors">
                  <td className="py-2.5 px-4">
                    <div className="font-mono font-semibold text-[#18161A] dark:text-white whitespace-nowrap">
                      {po.invoiceNumber}
                    </div>
                    <div className="text-[11px] text-[#6E6770] dark:text-[#98919B] sm:hidden">
                      {formatIndianDate(po.date)} ·{' '}
                      <span className="capitalize text-emerald-700 dark:text-emerald-400">
                        {po.paymentStatus}
                      </span>
                    </div>
                  </td>
                  <td className="py-2.5 px-3 font-mono hidden sm:table-cell whitespace-nowrap">
                    {formatIndianDate(po.date)}
                  </td>
                  <td className="py-2.5 px-3 font-medium">{po.supplierName}</td>
                  <td className="py-2.5 px-3 text-[#5E5860] dark:text-[#A49EA7] hidden md:table-cell">
                    {po.items.map((i) => `${i.productName} ×${i.qty}`).join(', ')}
                  </td>
                  <td className="py-2.5 px-3 hidden sm:table-cell">
                    <StatusIndicator
                      label={po.paymentStatus.charAt(0).toUpperCase() + po.paymentStatus.slice(1)}
                      tone={po.paymentStatus === 'paid' ? 'success' : po.paymentStatus === 'partial' ? 'warning' : 'danger'}
                    />
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold whitespace-nowrap">
                    {formatINR(po.totalAmount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Surface>

      <Modal open={open} onClose={() => setOpen(false)} title="Record Stock Purchase">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium mb-1">Invoice / Indent No *</label>
              <input
                type="text"
                required
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Supplier</label>
              <select
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
              >
                {bizSuppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium mb-1">Product</label>
              <select
                value={productId}
                onChange={(e) => {
                  setProductId(e.target.value);
                  const found = bizProducts.find((p) => p.id === e.target.value);
                  if (found) setUnitCost(String(found.costPrice));
                }}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
              >
                {bizProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (Stock: {p.stockQty})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Quantity Received</label>
              <input
                type="number"
                min="1"
                required
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Unit Cost (₹)</label>
              <input
                type="number"
                min="1"
                required
                value={unitCost}
                onChange={(e) => setUnitCost(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Payment Status</label>
              <select
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value as 'paid' | 'pending' | 'partial')}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
              >
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
                <option value="partial">Partial</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="px-4 py-2 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-wine-700 hover:bg-wine-800 text-white"
            >
              Save Purchase & Add Stock
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export const SupplierManagementPage: React.FC = () => {
  const { activeBusiness, suppliers, addSupplier } = useApp();
  const bizSuppliers = suppliers.filter((s) => s.businessId === activeBusiness.id);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState('Excise Liquor Supply');
  const [gstin, setGstin] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    addSupplier({
      businessId: activeBusiness.id,
      name: name.trim(),
      contactPerson: contactPerson.trim(),
      phone: phone.trim(),
      email: 'billing@supplier.in',
      gstin: gstin.trim() || '29AAACS1234A1Z5',
      category,
      outstandingBalance: 0,
      city: activeBusiness.city,
    });
    setOpen(false);
    setName('');
    setContactPerson('');
    setPhone('');
  };

  return (
    <div className="space-y-4 sm:space-y-5 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="qb-page-title font-bold tracking-tight font-display">Supplier Management</h1>
          <p className="text-xs sm:text-sm text-[#6B5E63] dark:text-[#A3969B] mt-1">
            KSBCL depots, craft beverage wholesalers, and kitchen supply partners.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-wine-700 hover:bg-wine-800 dark:bg-wine-600 text-white self-start shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Supplier
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
        {bizSuppliers.map((sup) => (
          <div
            key={sup.id}
            className="bg-white dark:bg-[#171519] border border-[#EAE4E6] dark:border-[#262128] rounded-xl p-4 sm:p-5 space-y-2.5 min-w-0"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="text-sm font-semibold font-display truncate">{sup.name}</h3>
                <div className="text-xs text-[#75676C] dark:text-[#9A8D93] truncate">
                  {sup.category} · {sup.city}
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-[11px] text-[#75676C] dark:text-[#9A8D93]">Payable</div>
                <div className="text-sm font-bold font-mono tabular-nums">
                  {formatINR(sup.outstandingBalance)}
                </div>
              </div>
            </div>
            <div className="pt-2 border-t border-[#F0EAEB] dark:border-[#241F26] text-xs text-[#594B50] dark:text-[#C5B9BE] flex flex-wrap gap-x-3 gap-y-1">
              <span>Contact: {sup.contactPerson}</span>
              <span>·</span>
              <span>{sup.phone}</span>
              <span>·</span>
              <span className="font-mono break-all">{sup.gstin}</span>
            </div>
          </div>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Add Supplier" size="sm">
        <form onSubmit={handleSave} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium mb-1">Supplier Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Contact Person *</label>
            <input
              type="text"
              required
              value={contactPerson}
              onChange={(e) => setContactPerson(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Phone *</label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Category</label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">GSTIN</label>
            <input
              type="text"
              value={gstin}
              onChange={(e) => setGstin(e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="px-3.5 py-2 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-wine-700 text-white"
            >
              Add Supplier
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
