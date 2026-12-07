import React, { useState } from 'react';
import { Pencil, Plus, Trash2, SlidersHorizontal } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Product } from '../../types';
import { formatINR } from '../../utils/format';
import { ConfirmDialog, Modal } from '../../components/common/Modal';
import {
  MetricLedger,
  PageHeader,
  SearchInput,
  SegmentedControl,
  StatusIndicator,
  Surface,
} from '../../components/common/DesignSystem';

export const ProductManagementPage: React.FC = () => {
  const { activeBusiness, products, addProduct, updateProduct, deleteProduct } = useApp();
  const isBar = activeBusiness.type === 'bar';
  const bizProducts = products.filter((p) => p.businessId === activeBusiness.id);

  const [search, setSearch] = useState('');
  const [kindFilter, setKindFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [sku, setSku] = useState('');
  const [barcode, setBarcode] = useState('');
  const [category, setCategory] = useState(isBar ? 'Scotch Whisky' : 'IMFL Whisky');
  const [itemKind, setItemKind] = useState<Product['itemKind']>('liquor');
  const [bottleSizeMl, setBottleSizeMl] = useState('750');
  const [price, setPrice] = useState('');
  const [costPrice, setCostPrice] = useState('');
  const [stockQty, setStockQty] = useState('12');
  const [reorderLevel, setReorderLevel] = useState('5');
  const [peg30, setPeg30] = useState('');
  const [peg60, setPeg60] = useState('');
  const [peg90, setPeg90] = useState('');

  const openAdd = () => {
    setEditing(null);
    setName('');
    setBrand('');
    setSku(`SKU-${Math.floor(1000 + Math.random() * 9000)}`);
    setBarcode(isBar ? '' : `890123400${Math.floor(1000 + Math.random() * 8999)}`);
    setCategory(isBar ? 'Scotch Whisky' : 'IMFL Whisky');
    setItemKind('liquor');
    setBottleSizeMl('750');
    setPrice('');
    setCostPrice('');
    setStockQty('12');
    setReorderLevel('5');
    setPeg30('240');
    setPeg60('460');
    setPeg90('680');
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setName(p.name);
    setBrand(p.brand);
    setSku(p.sku);
    setBarcode(p.barcode || '');
    setCategory(p.category);
    setItemKind(p.itemKind);
    setBottleSizeMl(String(p.bottleSizeMl || 750));
    setPrice(String(p.price));
    setCostPrice(String(p.costPrice));
    setStockQty(String(p.stockQty));
    setReorderLevel(String(p.reorderLevel));
    setPeg30(String(p.pegOptions?.find((o) => o.sizeMl === 30)?.price || ''));
    setPeg60(String(p.pegOptions?.find((o) => o.sizeMl === 60)?.price || ''));
    setPeg90(String(p.pegOptions?.find((o) => o.sizeMl === 90)?.price || ''));
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const numPrice = Number(price) || 0;
    const numCost = Number(costPrice) || Math.round(numPrice * 0.72);
    const pegOptions =
      isBar && itemKind === 'liquor' && Number(peg30) > 0
        ? [
            { sizeMl: 30, label: '30ml Peg', price: Number(peg30) },
            { sizeMl: 60, label: '60ml Large', price: Number(peg60) || Number(peg30) * 2 },
            { sizeMl: 90, label: '90ml Triple', price: Number(peg90) || Number(peg30) * 3 },
          ]
        : undefined;

    const payload: Omit<Product, 'id'> = {
      businessId: activeBusiness.id,
      name: name.trim(),
      brand: brand.trim() || 'House',
      sku: sku.trim(),
      barcode: barcode.trim() || undefined,
      category: category.trim(),
      itemKind,
      bottleSizeMl: itemKind === 'food' ? undefined : Number(bottleSizeMl) || 750,
      price: isBar && pegOptions ? pegOptions[0].price : numPrice,
      costPrice: numCost,
      mrp: numPrice,
      taxPercent: activeBusiness.taxRate,
      stockQty: Number(stockQty) || 0,
      openStockMl: isBar && itemKind === 'liquor' ? 750 : undefined,
      reorderLevel: Number(reorderLevel) || 5,
      pegOptions,
      active: true,
    };

    if (editing) {
      updateProduct(editing.id, payload);
    } else {
      addProduct(payload);
    }
    setModalOpen(false);
  };

  const filtered = bizProducts.filter((p) => {
    const q = search.toLowerCase();
    const matchSearch =
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      (p.barcode || '').includes(q);
    const matchKind = kindFilter === 'all' || p.itemKind === kindFilter;
    return matchSearch && matchKind;
  });

  const kindOptions = (
    isBar ? ['all', 'liquor', 'beer', 'food', 'mixer'] : ['all', 'liquor', 'beer', 'wine']
  ).map((k) => ({ value: k, label: k.charAt(0).toUpperCase() + k.slice(1) }));

  return (
    <div className="space-y-5 min-w-0">
      <PageHeader
        title="Product Catalogue"
        description={
          isBar
            ? 'Manage spirits with peg slabs (30/60/90ml), beers, mixers, and kitchen menu items.'
            : 'Manage liquor brands, bottle sizes (180ml–750ml), EAN barcodes, and MRP rates.'
        }
        actions={
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[36px] text-xs font-semibold rounded-md bg-wine-700 hover:bg-wine-800 dark:bg-wine-600 text-white whitespace-nowrap transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Product
          </button>
        }
      />

      <Surface className="p-3 sm:p-4 flex flex-col md:flex-row items-stretch md:items-center gap-2.5 sm:gap-3">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder={isBar ? 'Search spirit, starter, brand...' : 'Search bottle, brand, barcode...'}
          className="flex-1"
        />
        <SegmentedControl
          value={kindFilter}
          onChange={setKindFilter}
          options={kindOptions}
          className="overflow-x-auto max-w-full"
        />
      </Surface>

      <Surface className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5E2DC] dark:border-[#24222A] bg-[#FAF9F7] dark:bg-[#131216] text-[10px] font-semibold uppercase tracking-[0.07em] text-[#7A7571] dark:text-[#8E8A96]">
                <th className="py-2.5 px-3 sm:px-4">Product & Brand</th>
                <th className="py-2.5 px-3 sm:px-4 hidden md:table-cell">{isBar ? 'SKU / Category' : 'Barcode / Size'}</th>
                <th className="py-2.5 px-3 sm:px-4 text-right">{isBar ? 'Price' : 'MRP'}</th>
                <th className="py-2.5 px-3 sm:px-4 text-right hidden sm:table-cell">Cost</th>
                <th className="py-2.5 px-3 sm:px-4 text-right">Stock</th>
                <th className="py-2.5 px-3 sm:px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE7] dark:divide-[#211F27] text-xs">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-[#FAF8F5] dark:hover:bg-[#1B1920] transition-colors">
                  <td className="py-2.5 px-3 sm:px-4">
                    <div className="font-semibold leading-snug text-[#17151A] dark:text-[#F4F2F0]">{p.name}</div>
                    <div className="text-[11px] text-[#7A7571] dark:text-[#8E8A96]">
                      {p.brand} · {p.category}
                    </div>
                  </td>
                  <td className="py-2.5 px-3 sm:px-4 font-mono text-[11px] hidden md:table-cell">
                    {isBar ? (
                      <div>{p.sku}</div>
                    ) : (
                      <>
                        <div>{p.barcode || 'No barcode'}</div>
                        <div className="text-[#7A7571] dark:text-[#8E8A96]">{p.bottleSizeMl}ml</div>
                      </>
                    )}
                  </td>
                  <td className="py-2.5 px-3 sm:px-4 text-right font-mono tabular-nums font-semibold whitespace-nowrap">
                    {formatINR(p.price)}
                    {p.pegOptions && (
                      <div className="text-[10px] font-normal text-[#7A7571] dark:text-[#8E8A96]">
                        {p.pegOptions.length} peg slabs
                      </div>
                    )}
                  </td>
                  <td className="py-2.5 px-3 sm:px-4 text-right font-mono tabular-nums text-[#6B6662] dark:text-[#9893A0] hidden sm:table-cell whitespace-nowrap">
                    {formatINR(p.costPrice)}
                  </td>
                  <td className="py-2.5 px-3 sm:px-4 text-right font-mono tabular-nums whitespace-nowrap">
                    <span
                      className={
                        p.stockQty <= p.reorderLevel
                          ? 'text-red-600 dark:text-red-400 font-semibold'
                          : 'font-medium'
                      }
                    >
                      {p.stockQty}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 sm:px-4 text-right whitespace-nowrap space-x-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="p-1.5 rounded-md border border-[#DFDCD6] dark:border-[#2E2A35] text-[#5B5653] dark:text-[#BDB8C4] hover:text-wine-700 dark:hover:text-[#F09BB2] hover:bg-[#F5F2EE] dark:hover:bg-[#232028] transition-colors"
                      title="Edit product"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(p)}
                      className="p-1.5 rounded-md border border-[#DFDCD6] dark:border-[#2E2A35] text-[#5B5653] dark:text-[#BDB8C4] hover:text-red-600 dark:hover:text-red-400 hover:bg-[#F5F2EE] dark:hover:bg-[#232028] transition-colors"
                      title="Delete product"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Surface>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'Add New Product'}
        size="md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium mb-1">Product Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isBar ? 'e.g., Chivas Regal 12YO' : 'e.g., Signature Premier Whisky 750ml'}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Brand</label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="e.g., Diageo / Kitchen"
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Item Type</label>
              <select
                value={itemKind}
                onChange={(e) => setItemKind(e.target.value as Product['itemKind'])}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
              >
                <option value="liquor">Liquor / Spirit</option>
                <option value="beer">Beer</option>
                <option value="wine">Wine</option>
                {isBar && <option value="food">Food / Starter</option>}
                {isBar && <option value="mixer">Mixer / Beverage</option>}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">SKU Code</label>
              <input
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
              />
            </div>
            {!isBar ? (
              <div>
                <label className="block text-xs font-medium mb-1">EAN-13 Barcode</label>
                <input
                  type="text"
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
                />
              </div>
            ) : (
              <div>
                <label className="block text-xs font-medium mb-1">Category</label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-medium mb-1">
                {isBar ? 'Selling Price / Bottle MRP (₹) *' : 'Selling MRP (₹) *'}
              </label>
              <input
                type="number"
                required
                min="1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Purchase Cost (₹)</label>
              <input
                type="number"
                min="0"
                value={costPrice}
                onChange={(e) => setCostPrice(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Opening Stock Qty</label>
              <input
                type="number"
                min="0"
                value={stockQty}
                onChange={(e) => setStockQty(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Reorder Alert Level</label>
              <input
                type="number"
                min="1"
                value={reorderLevel}
                onChange={(e) => setReorderLevel(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
              />
            </div>
            {!isBar && (
              <div>
                <label className="block text-xs font-medium mb-1">Bottle Size (ml)</label>
                <select
                  value={bottleSizeMl}
                  onChange={(e) => setBottleSizeMl(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
                >
                  <option value="180">180ml (Nip)</option>
                  <option value="375">375ml (Half)</option>
                  <option value="650">650ml (Beer)</option>
                  <option value="750">750ml (Full)</option>
                  <option value="1000">1000ml (Litre)</option>
                </select>
              </div>
            )}
          </div>

          {isBar && itemKind === 'liquor' && (
            <div className="pt-3 border-t border-[#EAE4E6] dark:border-[#262128]">
              <div className="text-xs font-semibold mb-2">Peg Pricing Slabs (₹)</div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] mb-1">30ml Peg</label>
                  <input
                    type="number"
                    value={peg30}
                    onChange={(e) => setPeg30(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs font-mono rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] mb-1">60ml Large</label>
                  <input
                    type="number"
                    value={peg60}
                    onChange={(e) => setPeg60(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs font-mono rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] mb-1">90ml Triple</label>
                  <input
                    type="number"
                    value={peg90}
                    onChange={(e) => setPeg90(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs font-mono rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-wine-700 hover:bg-wine-800 text-white"
            >
              {editing ? 'Update Product' : 'Save Product'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteProduct(deleteTarget.id)}
        title={`Remove ${deleteTarget?.name}?`}
        message="This product will be removed from the active billing catalogue. Past invoices remain intact."
        confirmLabel="Remove"
        destructive
      />
    </div>
  );
};

export const InventoryManagementPage: React.FC = () => {
  const { activeBusiness, products, adjustStock } = useApp();
  const isBar = activeBusiness.type === 'bar';
  const bizProducts = products.filter((p) => p.businessId === activeBusiness.id);
  const [onlyLow, setOnlyLow] = useState(false);
  const [adjustTarget, setAdjustTarget] = useState<Product | null>(null);
  const [delta, setDelta] = useState('12');
  const [reason, setReason] = useState('Manual restock');

  const list = onlyLow ? bizProducts.filter((p) => p.stockQty <= p.reorderLevel) : bizProducts;
  const totalValue = bizProducts.reduce((s, p) => s + p.stockQty * p.costPrice, 0);

  const handleAdjust = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustTarget) return;
    adjustStock(adjustTarget.id, Number(delta) || 0, reason);
    setAdjustTarget(null);
  };

  const lowCount = bizProducts.filter((p) => p.stockQty <= p.reorderLevel).length;
  const totalUnits = bizProducts.reduce((s, p) => s + p.stockQty, 0);

  return (
    <div className="space-y-5 min-w-0">
      <PageHeader
        title="Inventory Register"
        description={
          isBar
            ? 'Live sealed bottle stock and open-pour ml tracking across spirits, beer, and kitchen items.'
            : 'Real-time shelf bottle register, excise reorder thresholds, and stock valuation.'
        }
        actions={
          <label className="inline-flex items-center gap-2 px-3 py-2 min-h-[36px] rounded-md border border-[#DFDCD6] dark:border-[#2E2A35] bg-white dark:bg-[#161519] text-xs font-medium cursor-pointer select-none">
            <input
              type="checkbox"
              checked={onlyLow}
              onChange={(e) => setOnlyLow(e.target.checked)}
              className="accent-[#7A1C35]"
            />
            Low-Stock Only ({lowCount})
          </label>
        }
      />

      <MetricLedger
        items={[
          { label: 'Inventory Valuation', value: formatINR(totalValue), meta: 'At purchase cost' },
          { label: 'Total Sealed Units', value: totalUnits.toLocaleString('en-IN'), meta: `${bizProducts.length} active SKUs` },
          {
            label: 'Low Stock Alerts',
            value: String(lowCount),
            meta: 'At or below reorder level',
            tone: lowCount > 0 ? 'warning' : 'positive',
          },
        ]}
      />

      <Surface className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5E2DC] dark:border-[#24222A] bg-[#FAF9F7] dark:bg-[#131216] text-[10px] font-semibold uppercase tracking-[0.07em] text-[#7A7571] dark:text-[#8E8A96]">
                <th className="py-2.5 px-3 sm:px-4">Item</th>
                <th className="py-2.5 px-3 sm:px-4 hidden sm:table-cell">Brand</th>
                <th className="py-2.5 px-3 sm:px-4 text-right">Sealed Stock</th>
                {isBar && <th className="py-2.5 px-3 sm:px-4 text-right hidden md:table-cell">Open Bottle</th>}
                <th className="py-2.5 px-3 sm:px-4 text-right hidden sm:table-cell">Reorder</th>
                <th className="py-2.5 px-3 sm:px-4 text-right">Stock Value</th>
                <th className="py-2.5 px-3 sm:px-4 text-right">Adjust</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE7] dark:divide-[#211F27] text-xs">
              {list.map((p) => {
                const isLow = p.stockQty <= p.reorderLevel;
                return (
                  <tr key={p.id} className="hover:bg-[#FAF8F5] dark:hover:bg-[#1B1920] transition-colors">
                    <td className="py-2.5 px-3 sm:px-4">
                      <div className="font-semibold text-[#17151A] dark:text-[#F4F2F0]">{p.name}</div>
                      <div className="text-[11px] text-[#7A7571] dark:text-[#8E8A96] sm:hidden">{p.brand}</div>
                    </td>
                    <td className="py-2.5 px-3 sm:px-4 text-[#6B6662] dark:text-[#9893A0] hidden sm:table-cell">{p.brand}</td>
                    <td className="py-2.5 px-3 sm:px-4 text-right font-mono tabular-nums font-semibold">
                      <div className="inline-flex items-center gap-2">
                        <span className={isLow ? 'text-red-600 dark:text-red-400' : ''}>{p.stockQty}</span>
                        {isLow && <StatusIndicator tone="warning" label="Low" />}
                      </div>
                    </td>
                    {isBar && (
                      <td className="py-2.5 px-3 sm:px-4 text-right font-mono tabular-nums text-[#6B6662] dark:text-[#9893A0] hidden md:table-cell">
                        {p.openStockMl ? `${p.openStockMl} ml` : '—'}
                      </td>
                    )}
                    <td className="py-2.5 px-3 sm:px-4 text-right font-mono tabular-nums hidden sm:table-cell text-[#6B6662] dark:text-[#9893A0]">
                      {p.reorderLevel}
                    </td>
                    <td className="py-2.5 px-3 sm:px-4 text-right font-mono tabular-nums font-medium">
                      {formatINR(p.stockQty * p.costPrice)}
                    </td>
                    <td className="py-2.5 px-3 sm:px-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setAdjustTarget(p);
                          setDelta('12');
                          setReason('KSBCL / Supplier restock');
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium rounded-md border border-[#DFDCD6] dark:border-[#2E2A35] hover:bg-[#EFECE8] dark:hover:bg-[#232028] transition-colors"
                      >
                        <SlidersHorizontal className="w-3 h-3" />
                        Adjust
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Surface>

      <Modal
        open={Boolean(adjustTarget)}
        onClose={() => setAdjustTarget(null)}
        title={`Adjust Stock — ${adjustTarget?.name || ''}`}
        subtitle={`Current stock: ${adjustTarget?.stockQty ?? 0} units`}
        size="sm"
      >
        <form onSubmit={handleAdjust} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1">
              Quantity Change (use negative for breakage/wastage)
            </label>
            <input
              type="number"
              required
              value={delta}
              onChange={(e) => setDelta(e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Reason</label>
            <input
              type="text"
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAdjustTarget(null)}
              className="px-3.5 py-2 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-wine-700 hover:bg-wine-800 text-white"
            >
              Apply Adjustment
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
