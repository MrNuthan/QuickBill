import React, { useMemo, useState } from 'react';
import {
  ArrowRightLeft,
  Barcode,
  Bookmark,
  CheckCircle2,
  ChefHat,
  ChevronDown,
  ChevronUp,
  CreditCard,
  Minus,
  Plus,
  Receipt,
  ShoppingCart,
  SlidersHorizontal,
  Smartphone,
  Trash2,
  Banknote,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BarTable, Bill, CartItem, KotTicket, PaymentMethod, PegOption, Product } from '../../types';
import { formatINR } from '../../utils/format';
import { Modal } from '../../components/common/Modal';
import { ReceiptModal } from '../../components/common/ReceiptModal';
import { SearchInput, Surface } from '../../components/common/DesignSystem';

type FloorVisualState = 'available' | 'occupied' | 'running_bill' | 'reserved';

function getTableVisualState(table: BarTable): FloorVisualState {
  if (table.currentCart.length > 0) {
    if (table.kotsSent.length > 0 || table.status === 'billed') {
      return 'running_bill';
    }
    return 'occupied';
  }
  if (table.status === 'reserved') {
    return 'reserved';
  }
  return 'available';
}

const TABLE_STATE_META: Record<
  FloorVisualState,
  {
    label: string;
    swatch: string;
    railBar: string;
    darkText: string;
    lightText: string;
    tileBg: string;
  }
> = {
  available: {
    label: 'Available',
    swatch: 'bg-emerald-400',
    railBar: 'bg-emerald-500',
    darkText: 'text-emerald-300',
    lightText: 'text-emerald-700 dark:text-emerald-400',
    tileBg: 'bg-[#1D1A22] border-white/[0.08] hover:border-emerald-400/45',
  },
  occupied: {
    label: 'Occupied',
    swatch: 'bg-amber-400',
    railBar: 'bg-amber-500',
    darkText: 'text-amber-300',
    lightText: 'text-amber-700 dark:text-amber-400',
    tileBg: 'bg-[#252019] border-amber-400/30 hover:border-amber-400/60',
  },
  running_bill: {
    label: 'Running Bill',
    swatch: 'bg-[#F08DA6]',
    railBar: 'bg-wine-500',
    darkText: 'text-[#F5A8BC]',
    lightText: 'text-wine-700 dark:text-[#F09BB2]',
    tileBg: 'bg-[#291720] border-[#D86485]/40 hover:border-[#F08DA6]/70',
  },
  reserved: {
    label: 'Reserved',
    swatch: 'bg-indigo-400',
    railBar: 'bg-indigo-500',
    darkText: 'text-indigo-300',
    lightText: 'text-indigo-700 dark:text-indigo-300',
    tileBg: 'bg-[#1B1D2C] border-indigo-400/35 hover:border-indigo-400/65',
  },
};

const KIND_ACCENT: Record<Product['itemKind'], { bar: string; label: string }> = {
  liquor: { bar: 'bg-wine-700 dark:bg-[#C9486D]', label: 'Spirit' },
  beer: { bar: 'bg-amber-500', label: 'Beer' },
  food: { bar: 'bg-emerald-600 dark:bg-emerald-500', label: 'Kitchen' },
  wine: { bar: 'bg-indigo-600 dark:bg-indigo-400', label: 'Wine' },
  mixer: { bar: 'bg-slate-400 dark:bg-slate-500', label: 'Mixer' },
};

export const PosBillingPage: React.FC = () => {
  const {
    activeBusiness,
    activeStaff,
    products,
    tables,
    creditCustomers,
    updateTableCart,
    toggleTableReserved,
    sendTableKot,
    transferTableOrder,
    completeBill,
    notify,
  } = useApp();

  const isBar = activeBusiness.type === 'bar';
  const mods = activeBusiness.enabledModules;
  const hasTables = isBar && mods.includes('table_management');
  const hasPegs = isBar && mods.includes('peg_management');
  const hasKot = isBar && mods.includes('kot');
  const hasBarcode = !isBar && mods.includes('barcode_scanning');
  const hasCredit = !isBar && mods.includes('credit_management') && Boolean(activeStaff?.canAllowCredit);

  const bizProducts = useMemo(
    () => products.filter((p) => p.businessId === activeBusiness.id && p.active),
    [products, activeBusiness.id]
  );
  const bizTables = useMemo(
    () => tables.filter((t) => t.businessId === activeBusiness.id),
    [tables, activeBusiness.id]
  );
  const bizCredits = useMemo(
    () => creditCustomers.filter((c) => c.businessId === activeBusiness.id),
    [creditCustomers, activeBusiness.id]
  );

  // Selected Table (Bar) or Counter Cart (Liquor Shop / Bar Takeaway)
  const [selectedTableId, setSelectedTableId] = useState<string>(bizTables[0]?.id || '');
  const [counterCart, setCounterCart] = useState<CartItem[]>([]);
  const [billingSource, setBillingSource] = useState<'barcode' | 'counter' | 'table'>(
    hasTables ? 'table' : 'counter'
  );
  const [mobileCartOpen, setMobileCartOpen] = useState(false);

  const activeTable = hasTables ? bizTables.find((t) => t.id === selectedTableId) || bizTables[0] : undefined;
  const activeTableState = activeTable ? getTableVisualState(activeTable) : undefined;
  const cart: CartItem[] = hasTables && activeTable ? activeTable.currentCart : counterCart;
  const totalCartItems = cart.reduce((s, i) => s + i.qty, 0);

  const setCart = (next: CartItem[]) => {
    if (hasTables && activeTable) {
      updateTableCart(activeTable.id, next, activeStaff?.name);
    } else {
      setCounterCart(next);
    }
  };

  // Search, Filters & Barcode
  const [search, setSearch] = useState('');
  const [kindTab, setKindTab] = useState('all');
  const [barcodeInput, setBarcodeInput] = useState('');

  // Peg Selector Modal (Bar)
  const [pegProduct, setPegProduct] = useState<Product | null>(null);
  const [pegQty, setPegQty] = useState<number>(1);

  // Transfer Table Modal
  const [transferOpen, setTransferOpen] = useState(false);
  const [transferTargetId, setTransferTargetId] = useState('');

  // KOT Preview Modal
  const [lastKot, setLastKot] = useState<KotTicket | null>(null);

  // Discount & Payment Modal
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [showReceiptPreview, setShowReceiptPreview] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [cashTendered, setCashTendered] = useState<string>('');
  const [splitCash, setSplitCash] = useState<string>('0');
  const [splitUpi, setSplitUpi] = useState<string>('0');
  const [splitCard, setSplitCard] = useState<string>('0');
  const [selectedCreditCustId, setSelectedCreditCustId] = useState<string>(bizCredits[0]?.id || '');

  // Generated Bill Receipt
  const [completedReceipt, setCompletedReceipt] = useState<Bill | null>(null);

  const maxDiscount = activeStaff?.maxDiscountPercent ?? 5;

  // Map product IDs to cart quantities for clear card indicators
  const cartQtyByProduct = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of cart) {
      map.set(item.productId, (map.get(item.productId) || 0) + item.qty);
    }
    return map;
  }, [cart]);

  // Floor state counts for status legend
  const floorCounts = useMemo(() => {
    const counts: Record<FloorVisualState, number> = {
      available: 0,
      occupied: 0,
      running_bill: 0,
      reserved: 0,
    };
    for (const tbl of bizTables) {
      counts[getTableVisualState(tbl)] += 1;
    }
    return counts;
  }, [bizTables]);

  // Category counts for segmented filter bar
  const categoryTabs = useMemo(() => {
    const keys = isBar ? ['all', 'liquor', 'beer', 'food', 'mixer'] : ['all', 'liquor', 'beer', 'wine'];
    return keys.map((k) => ({
      key: k,
      count: k === 'all' ? bizProducts.length : bizProducts.filter((p) => p.itemKind === k).length,
    }));
  }, [isBar, bizProducts]);

  const addItemToCart = (
    product: Product,
    peg?: PegOption,
    source: 'barcode' | 'counter' | 'table' = hasTables ? 'table' : 'counter',
    qtyToAdd = 1
  ) => {
    setBillingSource(source);
    const variantLabel = peg
      ? peg.label
      : product.bottleSizeMl
      ? `${product.bottleSizeMl}ml Bottle`
      : undefined;
    const unitPrice = peg ? peg.price : product.price;
    const key = `${product.id}-${peg?.sizeMl || 'std'}`;

    const existing = cart.find((i) => i.cartItemId === key);
    if (existing) {
      setCart(cart.map((i) => (i.cartItemId === key ? { ...i, qty: i.qty + qtyToAdd } : i)));
    } else {
      setCart([
        ...cart,
        {
          cartItemId: key,
          productId: product.id,
          name: product.name,
          brand: product.brand,
          itemKind: product.itemKind,
          variantLabel,
          pegMl: peg?.sizeMl,
          unitPrice,
          qty: qtyToAdd,
          taxPercent: product.taxPercent,
        },
      ]);
    }
  };

  const handleProductClick = (product: Product) => {
    if (hasPegs && product.pegOptions && product.pegOptions.length > 0) {
      setPegQty(1);
      setPegProduct(product);
    } else {
      addItemToCart(product);
    }
  };

  const handleBarcodeSubmit = (e?: React.FormEvent, directCode?: string) => {
    if (e) e.preventDefault();
    const code = (directCode ?? barcodeInput).trim();
    if (!code) return;
    const found = bizProducts.find((p) => p.barcode === code || p.sku.toLowerCase() === code.toLowerCase());
    if (found) {
      addItemToCart(found, undefined, 'barcode');
      notify(`Scanned: ${found.name} (${formatINR(found.price)})`);
      setBarcodeInput('');
    } else {
      notify(`No SKU matched barcode "${code}".`, 'error');
    }
  };

  const updateQty = (cartItemId: string, delta: number) => {
    const next = cart
      .map((i) => (i.cartItemId === cartItemId ? { ...i, qty: i.qty + delta } : i))
      .filter((i) => i.qty > 0);
    setCart(next);
  };

  const removeItem = (cartItemId: string) => {
    setCart(cart.filter((i) => i.cartItemId !== cartItemId));
  };

  // Calculations
  const subtotal = cart.reduce((s, i) => s + i.unitPrice * i.qty, 0);
  const clampedDiscount = Math.min(Math.max(0, discountPercent), maxDiscount);
  const discountAmount = Math.round((subtotal * clampedDiscount) / 100);
  const taxAmount = Math.round(
    cart.reduce((s, i) => {
      const lineSub = i.unitPrice * i.qty;
      const afterDisc = lineSub * (1 - clampedDiscount / 100);
      return s + (afterDisc * i.taxPercent) / 100;
    }, 0)
  );
  const grandTotal = Math.max(0, subtotal - discountAmount + taxAmount);

  const openPaymentScreen = () => {
    if (cart.length === 0) {
      notify('Add at least one item before generating a bill.', 'error');
      return;
    }
    setMobileCartOpen(false);
    setShowReceiptPreview(false);
    setPaymentMethod('cash');
    setCashTendered(String(grandTotal));
    setSplitCash(String(Math.floor(grandTotal / 2)));
    setSplitUpi(String(grandTotal - Math.floor(grandTotal / 2)));
    setSplitCard('0');
    setPaymentOpen(true);
  };

  const handleFinalizeBill = () => {
    if (paymentMethod === 'split') {
      const sum = (Number(splitCash) || 0) + (Number(splitUpi) || 0) + (Number(splitCard) || 0);
      if (sum !== grandTotal) {
        notify(`Split total (${formatINR(sum)}) must equal Grand Total (${formatINR(grandTotal)}).`, 'error');
        return;
      }
    }
    if (paymentMethod === 'credit' && !selectedCreditCustId) {
      notify('Please select an approved credit customer.', 'error');
      return;
    }

    const creditCust = bizCredits.find((c) => c.id === selectedCreditCustId);
    const createdBill = completeBill({
      businessId: activeBusiness.id,
      staffId: activeStaff?.id || 'staff-demo',
      staffName: activeStaff?.name || 'Counter Cashier',
      items: cart,
      discountPercent: clampedDiscount,
      paymentMethod,
      splitDetail:
        paymentMethod === 'split'
          ? { cash: Number(splitCash) || 0, upi: Number(splitUpi) || 0, card: Number(splitCard) || 0 }
          : undefined,
      tableId: activeTable?.id,
      tableName: activeTable?.name,
      customerId: paymentMethod === 'credit' ? creditCust?.id : undefined,
      customerName: paymentMethod === 'credit' ? creditCust?.name : undefined,
      billingSource,
    });

    if (!hasTables) {
      setCounterCart([]);
    }
    setDiscountPercent(0);
    setPaymentOpen(false);
    setMobileCartOpen(false);
    setCompletedReceipt(createdBill);
  };

  const handleSendKot = () => {
    if (!activeTable) return;
    const kot = sendTableKot(activeTable.id);
    if (kot) {
      setMobileCartOpen(false);
      setLastKot(kot);
    }
  };

  const handleTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTable || !transferTargetId) return;
    if (transferTableOrder(activeTable.id, transferTargetId)) {
      setSelectedTableId(transferTargetId);
      setTransferOpen(false);
    }
  };

  const filteredProducts = bizProducts.filter((p) => {
    const q = search.toLowerCase();
    const matchSearch =
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      (p.barcode || '').includes(q) ||
      p.category.toLowerCase().includes(q);
    const matchKind = kindTab === 'all' || p.itemKind === kindTab;
    return matchSearch && matchKind;
  });

  const cashChangeDue = Math.max(0, (Number(cashTendered) || 0) - grandTotal);
  const splitEntered = (Number(splitCash) || 0) + (Number(splitUpi) || 0) + (Number(splitCard) || 0);
  const splitRemaining = grandTotal - splitEntered;

  const renderCartPanel = (onCloseDrawer?: () => void) => (
    <>
      {/* Precision Receipt Header */}
      <div className="px-4 py-3 border-b border-[#E5E2DC] dark:border-[#24222A] flex items-center justify-between gap-2 shrink-0 bg-white dark:bg-[#161519] md:rounded-t-xl">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-md bg-[#141216] dark:bg-[#23202A] text-white flex items-center justify-center shrink-0">
            <Receipt className="w-4 h-4 text-[#F09BB2]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold font-display text-[#17151A] dark:text-[#F4F2F0] truncate">
                {hasTables && activeTable ? `Table ${activeTable.name}` : 'Counter Order'}
              </h2>
              {hasTables && activeTableState && (
                <span className={`inline-flex items-center gap-1 text-[11px] font-medium shrink-0 ${TABLE_STATE_META[activeTableState].lightText}`}>
                  <span className={`w-1.5 h-1.5 rounded-[2px] ${TABLE_STATE_META[activeTableState].swatch}`} />
                  {TABLE_STATE_META[activeTableState].label}
                </span>
              )}
            </div>
            <div className="text-[11px] text-[#7A7571] dark:text-[#8E8A96] truncate font-mono tabular-nums">
              {totalCartItems} {totalCartItems === 1 ? 'unit' : 'units'} · {activeStaff?.name || 'Cashier'}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {cart.length > 0 && (
            <button
              type="button"
              onClick={() => setCart([])}
              className="text-xs font-medium text-[#7A7571] dark:text-[#8E8A96] hover:text-red-600 dark:hover:text-red-400 px-2 py-1 rounded-md transition-colors"
            >
              Clear
            </button>
          )}
          {onCloseDrawer && (
            <button
              type="button"
              onClick={onCloseDrawer}
              className="p-2 rounded-md text-[#6B6662] dark:text-[#9893A0] hover:bg-[#EFECE8] dark:hover:bg-[#232028]"
              aria-label="Close cart drawer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Receipt Line Items */}
      <div className="flex-1 overflow-y-auto divide-y divide-[#EFECE7] dark:divide-[#211F27] px-4 bg-white dark:bg-[#161519]">
        {cart.length === 0 ? (
          <div className="py-7 px-3 text-center space-y-2">
            <div className="w-9 h-9 mx-auto rounded-md bg-[#F5F4F2] dark:bg-[#1E1C24] border border-[#E5E2DC] dark:border-[#2A2731] flex items-center justify-center text-[#7A7571] dark:text-[#8E8A96]">
              <ShoppingCart className="w-4 h-4" />
            </div>
            <div className="text-xs font-semibold text-[#17151A] dark:text-[#F4F2F0]">
              {hasTables && activeTable ? `Table ${activeTable.name} is clear` : 'No items in order'}
            </div>
            <p className="text-[11px] text-[#7A7571] dark:text-[#8E8A96] max-w-[220px] mx-auto leading-relaxed">
              {hasBarcode
                ? 'Scan an EAN-13 bottle barcode or select a product tile.'
                : 'Tap 30/60/90ml pour buttons on spirits or add kitchen items.'}
            </p>
          </div>
        ) : (
          cart.map((item) => (
            <div key={item.cartItemId} className="py-2.5 flex items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-[#17151A] dark:text-[#F4F2F0] truncate">
                  {item.name}
                </div>
                <div className="text-[11px] text-[#7A7571] dark:text-[#8E8A96] font-mono tabular-nums truncate">
                  {item.variantLabel ? `${item.variantLabel} · ` : ''}
                  {formatINR(item.unitPrice)}
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => updateQty(item.cartItemId, -1)}
                  className="w-7 h-7 rounded-md border border-[#DFDCD6] dark:border-[#2E2A35] flex items-center justify-center hover:bg-[#EFECE8] dark:hover:bg-[#232028] transition-colors"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className="w-5 text-center text-xs font-mono font-semibold tabular-nums">
                  {item.qty}
                </span>
                <button
                  type="button"
                  onClick={() => updateQty(item.cartItemId, 1)}
                  className="w-7 h-7 rounded-md border border-[#DFDCD6] dark:border-[#2E2A35] flex items-center justify-center hover:bg-[#EFECE8] dark:hover:bg-[#232028] transition-colors"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => removeItem(item.cartItemId)}
                  className="w-7 h-7 flex items-center justify-center text-[#8B8580] dark:text-[#85808E] hover:text-red-600 dark:hover:text-red-400 transition-colors"
                  aria-label="Remove item"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="w-14 sm:w-16 text-right text-xs font-mono font-semibold tabular-nums shrink-0 text-[#17151A] dark:text-[#F4F2F0]">
                {formatINR(item.unitPrice * item.qty)}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Anchored Deep Charcoal Checkout Dock */}
      <div className="p-3.5 sm:p-4 bg-[#141216] text-[#F4F2F0] md:rounded-b-xl border-t border-white/[0.08] space-y-2.5 shrink-0">
        <div className="flex items-center justify-between gap-3 text-xs">
          <label htmlFor="pos-discount-input" className="text-[#BDB8C4] font-medium">
            Discount % <span className="text-[#85808E] font-normal">(Max {maxDiscount}%)</span>
          </label>
          <input
            id="pos-discount-input"
            type="number"
            min={0}
            max={maxDiscount}
            value={discountPercent}
            onChange={(e) =>
              setDiscountPercent(Math.min(maxDiscount, Math.max(0, Number(e.target.value) || 0)))
            }
            className="w-16 px-2 py-1 text-right text-xs font-mono tabular-nums rounded-md border border-white/[0.14] bg-[#1E1B24] text-white focus:outline-none focus:border-[#E88FA6]"
          />
        </div>

        <div className="space-y-1 text-xs">
          <div className="flex justify-between text-[#A8A3B0]">
            <span>Subtotal</span>
            <span className="font-mono tabular-nums text-[#E5E2DC]">{formatINR(subtotal)}</span>
          </div>
          {discountAmount > 0 && (
            <div className="flex justify-between text-emerald-400">
              <span>Discount ({clampedDiscount}%)</span>
              <span className="font-mono tabular-nums">-{formatINR(discountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between text-[#A8A3B0]">
            <span>Applicable Tax (GST / VAT)</span>
            <span className="font-mono tabular-nums text-[#E5E2DC]">{formatINR(taxAmount)}</span>
          </div>
          <div className="flex justify-between items-baseline pt-2.5 mt-1 border-t border-white/[0.1]">
            <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#BDB8C4]">
              Grand Total
            </span>
            <span className="text-xl font-bold font-mono tabular-nums text-white">
              {formatINR(grandTotal)}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2 pt-1">
          <button
            type="button"
            disabled={cart.length === 0}
            onClick={openPaymentScreen}
            className="w-full min-h-[44px] py-2.5 px-4 text-xs sm:text-sm font-semibold rounded-md bg-wine-700 hover:bg-wine-600 text-white disabled:opacity-35 transition-colors"
          >
            Collect Payment · {formatINR(grandTotal)}
          </button>
          {hasKot && activeTable && (
            <button
              type="button"
              disabled={cart.length === 0}
              onClick={handleSendKot}
              className="w-full min-h-[38px] inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium rounded-md border border-white/[0.15] bg-white/[0.04] hover:bg-white/[0.09] text-[#E5E2DC] disabled:opacity-35 transition-colors"
            >
              <ChefHat className="w-3.5 h-3.5 shrink-0 text-[#F09BB2]" />
              Dispatch KOT ({activeTable.kotsSent.length} sent)
            </button>
          )}
        </div>
      </div>
    </>
  );

  return (
    <div className="space-y-3.5 sm:space-y-4 pb-20 md:pb-0 min-w-0">
      {/* Bar Floor Command Strip (Deep Charcoal Architectural Band) */}
      {hasTables && (
        <div className="bg-[#141216] text-[#F4F2F0] border border-white/[0.08] rounded-xl p-3 sm:p-4 min-w-0 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs min-w-0">
              <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#9E99A6]">
                Floor Service
              </span>
              {activeTable && (
                <>
                  <span className="text-white/20">|</span>
                  <span className="text-[#D4D0DA]">
                    Active:{' '}
                    <strong className="font-mono text-white">{activeTable.name}</strong>{' '}
                    <span className="text-[#9E99A6]">
                      ({activeTable.section} · {activeTable.seats} seats)
                    </span>
                  </span>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Status Legend */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#BDB8C4]">
                {(['available', 'occupied', 'running_bill', 'reserved'] as FloorVisualState[]).map((st) => (
                  <span key={st} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                    <span className={`w-2 h-2 rounded-[2px] ${TABLE_STATE_META[st].swatch}`} aria-hidden="true" />
                    <span>{TABLE_STATE_META[st].label}</span>
                    <span className="font-mono tabular-nums text-[#85808E]">
                      {floorCounts[st]}
                    </span>
                  </span>
                ))}
              </div>

              {/* Active Table Quick Actions */}
              {activeTable && activeTable.currentCart.length === 0 && (
                <button
                  type="button"
                  onClick={() => toggleTableReserved(activeTable.id)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium rounded-md border border-white/[0.14] bg-white/[0.04] hover:bg-white/[0.1] text-[#E5E2DC] whitespace-nowrap transition-colors"
                >
                  <Bookmark className="w-3 h-3" />
                  {activeTable.status === 'reserved' ? 'Release' : 'Reserve'}
                </button>
              )}
              {activeTable && activeTable.currentCart.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const other = bizTables.find((t) => t.id !== activeTable.id);
                    setTransferTargetId(other?.id || '');
                    setTransferOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium rounded-md border border-white/[0.14] bg-white/[0.04] hover:bg-white/[0.1] text-[#E5E2DC] whitespace-nowrap transition-colors"
                >
                  <ArrowRightLeft className="w-3 h-3" />
                  Transfer
                </button>
              )}
            </div>
          </div>

          {/* Horizontal Scrollable Floor Table Tiles */}
          <div className="flex items-stretch gap-2 overflow-x-auto pb-1">
            {bizTables.map((t) => {
              const running = t.currentCart.reduce((s, i) => s + i.unitPrice * i.qty, 0);
              const itemCount = t.currentCart.reduce((s, i) => s + i.qty, 0);
              const selected = activeTable?.id === t.id;
              const vState = getTableVisualState(t);
              const meta = TABLE_STATE_META[vState];

              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTableId(t.id)}
                  className={`relative overflow-hidden px-3 pt-2.5 pb-2 rounded-lg border text-left shrink-0 min-w-[116px] sm:min-w-[126px] transition-all flex flex-col justify-between gap-1.5 ${
                    selected
                      ? 'bg-[#2B1722] border-[#E88FA6] ring-2 ring-[#E88FA6]/25'
                      : meta.tileBg
                  }`}
                >
                  <span className={`absolute top-0 inset-x-0 h-[3px] ${meta.railBar}`} aria-hidden="true" />
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <span className="text-xs font-bold font-mono text-white">
                      {t.name}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-mono tabular-nums text-[#9E99A6]">
                      <Users className="w-2.5 h-2.5" />
                      {t.seats}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className={`w-1.5 h-1.5 rounded-[2px] shrink-0 ${meta.swatch}`} aria-hidden="true" />
                    <span className={`text-[10px] font-semibold leading-none ${meta.darkText}`}>
                      {meta.label}
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between gap-1.5 pt-1 border-t border-white/[0.08]">
                    <span className="text-xs font-bold font-mono tabular-nums text-white">
                      {running > 0 ? formatINR(running) : vState === 'reserved' ? 'Booked' : 'Open'}
                    </span>
                    {itemCount > 0 && (
                      <span className="text-[10px] font-mono tabular-nums text-[#BDB8C4]">
                        {itemCount}i
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Liquor Shop Barcode Command Strip */}
      {hasBarcode && (
        <div className="bg-[#141216] text-[#F4F2F0] border border-white/[0.08] rounded-xl p-3 sm:p-3.5 flex flex-col lg:flex-row lg:items-center gap-2.5 sm:gap-3 min-w-0">
          <form onSubmit={handleBarcodeSubmit} className="flex-1 flex items-center gap-2 min-w-0">
            <div className="relative flex-1 min-w-0">
              <Barcode className="w-4 h-4 text-[#F09BB2] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={barcodeInput}
                onChange={(e) => setBarcodeInput(e.target.value)}
                placeholder="Scan EAN-13 barcode (e.g. 8901234001015)"
                className="w-full pl-9 pr-3 py-2 text-xs font-mono rounded-md border border-white/[0.14] bg-[#1E1B24] text-white placeholder:text-[#85808E] focus:outline-none focus:border-[#E88FA6] min-h-[38px]"
              />
            </div>
            <button
              type="submit"
              className="px-3.5 sm:px-4 py-2 min-h-[38px] text-xs font-semibold rounded-md bg-wine-700 hover:bg-wine-600 text-white whitespace-nowrap shrink-0 transition-colors"
            >
              Scan Add
            </button>
          </form>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 text-[11px]">
            <span className="text-[#9E99A6] mr-0.5 whitespace-nowrap shrink-0">
              Quick Scan:
            </span>
            {bizProducts
              .filter((p) => p.barcode)
              .slice(0, 3)
              .map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleBarcodeSubmit(undefined, p.barcode)}
                  className="px-2.5 py-1.5 rounded-md border border-white/[0.12] bg-white/[0.04] hover:bg-white/[0.1] text-[#E5E2DC] font-mono transition-colors whitespace-nowrap shrink-0"
                >
                  {p.brand} ({p.bottleSizeMl}ml)
                </button>
              ))}
          </div>
        </div>
      )}

      {/* Main Split Workspace: Side-by-side on Tablet (md) and Desktop (lg/xl) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 lg:gap-5 items-start">
        {/* Product Search, Categories & Grid */}
        <div className="md:col-span-7 xl:col-span-8 space-y-3 min-w-0">
          <Surface className="p-2.5 sm:p-3 flex flex-col sm:flex-row gap-2 sm:gap-2.5 min-w-0">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder={isBar ? 'Search spirits, beer, starters, mixers...' : 'Search brand, bottle size, SKU...'}
              className="flex-1"
            />
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[#EFECE8] dark:bg-[#1D1B23] border border-[#E5E2DC] dark:border-[#2A2732] overflow-x-auto shrink-0">
              {categoryTabs.map(({ key, count }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setKindTab(key)}
                  className={`px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-md capitalize whitespace-nowrap transition-colors ${
                    kindTab === key
                      ? 'bg-[#141216] text-white dark:bg-white dark:text-[#141216] font-semibold'
                      : 'text-[#5B5653] dark:text-[#9E99A6] hover:text-[#17151A] dark:hover:text-white'
                  }`}
                >
                  {key}{' '}
                  <span className="font-mono text-[10px] opacity-75 tabular-nums">({count})</span>
                </button>
              ))}
            </div>
          </Surface>

          {filteredProducts.length === 0 ? (
            <Surface className="p-8 text-center space-y-2">
              <div className="text-sm font-semibold">No matching items found</div>
              <p className="text-xs text-[#7A7571] dark:text-[#8E8A96]">
                Try clearing your search term or switching categories.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setKindTab('all');
                }}
                className="px-3.5 py-1.5 text-xs font-semibold rounded-md border border-[#DFDCD6] dark:border-[#2E2A35] hover:bg-[#EFECE8] dark:hover:bg-[#232028]"
              >
                Reset Filters
              </button>
            </Surface>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-3">
              {filteredProducts.map((prod) => {
                const outOfStock = prod.stockQty <= 0;
                const lowStock = !outOfStock && prod.stockQty <= prod.reorderLevel;
                const isPegItem = hasPegs && Boolean(prod.pegOptions && prod.pegOptions.length > 0);
                const inCartCount = cartQtyByProduct.get(prod.id) || 0;
                const stdCartKey = `${prod.id}-std`;
                const accent = KIND_ACCENT[prod.itemKind];

                return (
                  <div
                    key={prod.id}
                    role="button"
                    tabIndex={outOfStock ? -1 : 0}
                    aria-disabled={outOfStock}
                    onClick={() => {
                      if (!outOfStock) handleProductClick(prod);
                    }}
                    onKeyDown={(e) => {
                      if (!outOfStock && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        handleProductClick(prod);
                      }
                    }}
                    className={`relative overflow-hidden pt-3.5 pb-3 px-3 sm:px-3.5 rounded-xl border text-left flex flex-col justify-between min-h-[154px] sm:min-h-[160px] h-full min-w-0 transition-all select-none ${
                      outOfStock
                        ? 'opacity-50 cursor-not-allowed bg-[#F3F1EE] dark:bg-[#131216] border-[#E5E2DC] dark:border-[#24222A]'
                        : inCartCount > 0
                        ? 'cursor-pointer bg-[#FDF9FA] dark:bg-[#1D161C] border-wine-700/60 dark:border-[#D86485]/60'
                        : 'cursor-pointer bg-white dark:bg-[#161519] border-[#E5E2DC] dark:border-[#24222A] hover:border-[#C5BFB8] dark:hover:border-[#3A3544]'
                    }`}
                  >
                    {/* Category-Keyed Top Signal Strip */}
                    <span className={`absolute top-0 inset-x-0 h-[3px] ${accent.bar}`} aria-hidden="true" />

                    {/* Top: Brand/Volume & Available Stock */}
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center justify-between gap-1.5 text-[10px]">
                        <span className="uppercase tracking-[0.06em] font-semibold text-[#7A7571] dark:text-[#8E8A96] truncate">
                          {prod.brand}
                          {prod.bottleSizeMl ? ` · ${prod.bottleSizeMl}ml` : ''}
                        </span>
                        <span
                          className={`font-mono tabular-nums font-semibold shrink-0 ${
                            outOfStock
                              ? 'text-red-600 dark:text-red-400'
                              : lowStock
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-[#6B6662] dark:text-[#9893A0]'
                          }`}
                        >
                          {outOfStock ? 'Out' : `Stock: ${prod.stockQty}`}
                        </span>
                      </div>

                      <div className="text-[13px] font-semibold text-[#17151A] dark:text-[#F4F2F0] line-clamp-2 leading-snug">
                        {prod.name}
                      </div>
                    </div>

                    {/* One-Tap Quick-Pour Strip for Bar Spirits OR Price + Stepper */}
                    {isPegItem && prod.pegOptions && !outOfStock ? (
                      <div className="pt-2.5 mt-2 border-t border-[#EFECE7] dark:border-[#24222A] space-y-2">
                        <div className="flex items-baseline justify-between gap-1">
                          <span className="text-[14px] font-bold font-mono tabular-nums text-wine-700 dark:text-[#F09BB2]">
                            {formatINR(prod.price)}
                            <span className="text-[10px] font-normal text-[#7A7571] dark:text-[#8E8A96]"> /30ml</span>
                          </span>
                          <div className="flex items-center gap-1.5">
                            {inCartCount > 0 && (
                              <span className="text-[10px] font-mono font-bold tabular-nums text-wine-700 dark:text-[#F09BB2]">
                                {inCartCount} in bill
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleProductClick(prod);
                              }}
                              title="Choose quantity & serving size"
                              className="p-1 rounded border border-[#E5E2DC] dark:border-[#2E2A35] text-[#6B6662] dark:text-[#9893A0] hover:text-wine-700 dark:hover:text-[#F09BB2] transition-colors"
                            >
                              <SlidersHorizontal className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                        <div
                          className="grid grid-cols-3 gap-1"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {prod.pegOptions.slice(0, 3).map((opt) => (
                            <button
                              key={opt.sizeMl}
                              type="button"
                              onClick={() => addItemToCart(prod, opt, hasTables ? 'table' : 'counter', 1)}
                              className="py-1.5 px-1 rounded-md border border-[#E5E2DC] dark:border-[#2E2A35] bg-[#FAF9F7] dark:bg-[#1E1C24] hover:border-wine-700 hover:bg-wine-700 hover:text-white dark:hover:bg-wine-600 text-center transition-colors"
                            >
                              <div className="text-[10px] font-mono font-bold leading-none">
                                {opt.sizeMl}ml
                              </div>
                              <div className="text-[9px] font-mono opacity-80 mt-0.5 tabular-nums leading-none">
                                ₹{opt.price}
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="pt-2.5 mt-2 border-t border-[#EFECE7] dark:border-[#24222A] flex items-end justify-between gap-1.5">
                        <div className="min-w-0">
                          <div className="text-[15px] font-bold font-mono tabular-nums text-wine-700 dark:text-[#F09BB2] leading-tight">
                            {formatINR(prod.price)}
                          </div>
                          {!isBar && (
                            <div className="text-[10px] font-mono text-[#7A7571] dark:text-[#8E8A96]">
                              MRP incl.
                            </div>
                          )}
                        </div>

                        {!outOfStock &&
                          (inCartCount > 0 ? (
                            <div
                              className="inline-flex items-center gap-1 bg-white dark:bg-[#141216] border border-wine-700/45 dark:border-[#D86485]/50 rounded-md p-0.5 shrink-0"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                onClick={() => updateQty(stdCartKey, -1)}
                                className="w-6 h-6 rounded flex items-center justify-center text-wine-700 dark:text-[#F09BB2] hover:bg-[#FDF3F5] dark:hover:bg-[#2B1720]"
                                aria-label={`Remove one ${prod.name}`}
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="min-w-[18px] text-center text-xs font-mono font-bold tabular-nums text-[#17151A] dark:text-[#F4F2F0]">
                                {inCartCount}
                              </span>
                              <button
                                type="button"
                                onClick={() => addItemToCart(prod)}
                                className="w-6 h-6 rounded flex items-center justify-center text-wine-700 dark:text-[#F09BB2] hover:bg-[#FDF3F5] dark:hover:bg-[#2B1720]"
                                aria-label={`Add one ${prod.name}`}
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                addItemToCart(prod);
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold rounded-md border border-[#DFDCD6] dark:border-[#2E2A35] text-[#17151A] dark:text-[#E5E2DC] hover:border-wine-700 hover:bg-wine-700 hover:text-white dark:hover:bg-wine-600 transition-colors shrink-0"
                            >
                              <Plus className="w-3 h-3" />
                              Add
                            </button>
                          ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Tablet & Desktop Sticky Billing Cart Panel */}
        <div className="hidden md:flex md:col-span-5 xl:col-span-4 bg-white dark:bg-[#161519] border border-[#E5E2DC] dark:border-[#24222A] rounded-xl flex-col md:sticky md:top-20 max-h-[calc(100vh-6rem)] min-w-0 overflow-hidden">
          {renderCartPanel()}
        </div>
      </div>

      {/* Mobile Sticky Bottom Checkout Bar (<768px) — Deep Charcoal Command Dock */}
      <div className="fixed bottom-0 inset-x-0 md:hidden z-30 bg-[#141216]/96 backdrop-blur-sm border-t border-white/[0.1] px-3.5 py-2.5 text-white">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setMobileCartOpen(true)}
            className="flex items-center gap-2.5 min-w-0 flex-1 text-left"
          >
            <div className="w-10 h-10 rounded-md bg-white/[0.08] border border-white/[0.1] text-[#F09BB2] flex items-center justify-center shrink-0 relative">
              <ShoppingCart className="w-4 h-4" />
              {totalCartItems > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-wine-600 text-white text-[10px] font-mono font-bold flex items-center justify-center">
                  {totalCartItems}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <div className="text-[11px] text-[#BDB8C4] flex items-center gap-1 truncate">
                <span>{hasTables && activeTable ? `Table ${activeTable.name}` : 'Order'}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-0.5 text-[#F09BB2] font-medium">
                  View <ChevronUp className="w-3 h-3" />
                </span>
              </div>
              <div className="text-base font-bold font-mono tabular-nums text-white leading-tight">
                {formatINR(grandTotal)}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => (cart.length > 0 ? openPaymentScreen() : setMobileCartOpen(true))}
            className="min-h-[42px] px-4 py-2 text-xs font-semibold rounded-md bg-wine-700 hover:bg-wine-600 text-white whitespace-nowrap shrink-0 transition-colors"
          >
            {cart.length > 0 ? 'Checkout' : 'Open Cart'}
          </button>
        </div>
      </div>

      {/* Mobile Slide-Up Cart Drawer (<768px) */}
      {mobileCartOpen && (
        <div className="fixed inset-0 z-40 md:hidden flex items-end bg-black/60 backdrop-blur-[1px]">
          <div
            className="absolute inset-0"
            onClick={() => setMobileCartOpen(false)}
            aria-hidden="true"
          />
          <div className="qb-animate-modal relative w-full max-h-[88dvh] bg-white dark:bg-[#161519] rounded-t-2xl border-t border-[#E5E2DC] dark:border-[#24222A] flex flex-col overflow-hidden shadow-2xl">
            <div className="w-10 h-1 rounded-full bg-[#D5D1CA] dark:bg-[#3A3644] mx-auto mt-2.5 mb-1 shrink-0" />
            {renderCartPanel(() => setMobileCartOpen(false))}
          </div>
        </div>
      )}

      {/* Serving Size / Peg Selection Modal (Bar Alcoholic Beverages) */}
      <Modal
        open={Boolean(pegProduct)}
        onClose={() => setPegProduct(null)}
        title={pegProduct?.name || 'Select Serving Size'}
        subtitle={
          pegProduct
            ? `${pegProduct.brand} · Available Stock: ${pegProduct.stockQty} bottles`
            : 'Choose serving size to add to active order'
        }
        size="sm"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3 p-3 rounded-lg bg-[#FAF9F7] dark:bg-[#131216] border border-[#E5E2DC] dark:border-[#24222A]">
            <span className="text-xs font-medium text-[#5B5653] dark:text-[#BDB8C4]">
              Pour Quantity
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPegQty((q) => Math.max(1, q - 1))}
                className="w-8 h-8 rounded-md border border-[#DFDCD6] dark:border-[#2E2A35] bg-white dark:bg-[#161519] flex items-center justify-center hover:bg-[#EFECE8] dark:hover:bg-[#232028]"
                aria-label="Decrease pour quantity"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-7 text-center text-sm font-mono font-bold tabular-nums">
                {pegQty}
              </span>
              <button
                type="button"
                onClick={() => setPegQty((q) => Math.min(12, q + 1))}
                className="w-8 h-8 rounded-md border border-[#DFDCD6] dark:border-[#2E2A35] bg-white dark:bg-[#161519] flex items-center justify-center hover:bg-[#EFECE8] dark:hover:bg-[#232028]"
                aria-label="Increase pour quantity"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {pegProduct?.pegOptions?.map((opt) => (
              <button
                key={opt.sizeMl}
                type="button"
                onClick={() => {
                  if (pegProduct) addItemToCart(pegProduct, opt, hasTables ? 'table' : 'counter', pegQty);
                  setPegProduct(null);
                }}
                className="p-3.5 rounded-lg border border-[#E5E2DC] dark:border-[#2A2731] hover:border-wine-700 hover:bg-[#FDF3F5] dark:hover:bg-[#2B1720] text-left transition-colors min-h-[72px] flex flex-col justify-between"
              >
                <div className="text-xs font-semibold text-[#17151A] dark:text-[#F4F2F0]">
                  {opt.label}
                </div>
                <div className="mt-1 flex items-baseline justify-between gap-1">
                  <span className="text-base font-bold font-mono tabular-nums text-wine-700 dark:text-[#F09BB2]">
                    {formatINR(opt.price * pegQty)}
                  </span>
                  {pegQty > 1 && (
                    <span className="text-[10px] font-mono text-[#7A7571] dark:text-[#8E8A96]">
                      {pegQty}×{formatINR(opt.price)}
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      </Modal>

      {/* Transfer Table Modal */}
      <Modal
        open={transferOpen}
        onClose={() => setTransferOpen(false)}
        title={`Transfer Order from ${activeTable?.name || ''}`}
        subtitle="Move all running items and KOTs to another table"
        size="sm"
      >
        <form onSubmit={handleTransfer} className="space-y-4">
          <select
            value={transferTargetId}
            onChange={(e) => setTransferTargetId(e.target.value)}
            className="qb-input w-full px-3 py-2.5 text-xs"
          >
            {bizTables
              .filter((t) => t.id !== activeTable?.id)
              .map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.section} — {TABLE_STATE_META[getTableVisualState(t)].label})
                </option>
              ))}
          </select>
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
            <button
              type="button"
              onClick={() => setTransferOpen(false)}
              className="px-3.5 py-2.5 text-xs rounded-md border border-[#DFDCD6] dark:border-[#2E2A35]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2.5 text-xs font-semibold rounded-md bg-wine-700 hover:bg-wine-800 text-white"
            >
              Confirm Transfer
            </button>
          </div>
        </form>
      </Modal>

      {/* KOT Preview Modal */}
      <Modal
        open={Boolean(lastKot)}
        onClose={() => setLastKot(null)}
        title={`KOT Dispatched — ${lastKot?.kotNumber || ''}`}
        subtitle={`Table ${lastKot?.tableName || ''}`}
        size="sm"
      >
        {lastKot && (
          <div className="space-y-3 text-xs font-mono">
            <div className="p-3.5 rounded-lg bg-[#FAF9F7] dark:bg-[#131216] border border-dashed border-[#D5D1CA] dark:border-[#34303D] space-y-2">
              {lastKot.items.map((it, idx) => (
                <div key={idx} className="flex justify-between gap-2">
                  <span>
                    {it.qty}× {it.name} {it.variant ? `(${it.variant})` : ''}
                  </span>
                  <span className="text-[#7A7571] dark:text-[#8E8A96] shrink-0">{it.station}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setLastKot(null)}
                className="w-full sm:w-auto px-4 py-2.5 text-xs font-sans font-semibold rounded-md bg-wine-700 hover:bg-wine-800 text-white"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Payment Checkout Modal */}
      <Modal
        open={paymentOpen}
        onClose={() => setPaymentOpen(false)}
        title="Collect Payment & Generate Bill"
        subtitle={
          hasTables && activeTable
            ? `Table ${activeTable.name} (${activeTable.section}) · ${totalCartItems} items`
            : `Counter Checkout · ${totalCartItems} items`
        }
        size="md"
      >
        <div className="space-y-4">
          {/* Deep Charcoal Payable Summary + Expandable Receipt Preview */}
          <div className="rounded-lg bg-[#141216] text-white p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.09em] text-[#9E99A6]">
                  Payable Grand Total
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-white mt-0.5">
                  {formatINR(grandTotal)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowReceiptPreview((v) => !v)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium rounded-md border border-white/[0.15] bg-white/[0.06] hover:bg-white/[0.12] text-[#E5E2DC] transition-colors"
              >
                <Receipt className="w-3.5 h-3.5 text-[#F09BB2]" />
                {showReceiptPreview ? 'Hide Items' : 'Preview Bill'}
                {showReceiptPreview ? (
                  <ChevronUp className="w-3 h-3" />
                ) : (
                  <ChevronDown className="w-3 h-3" />
                )}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono tabular-nums text-[#BDB8C4]">
              <span>Subtotal {formatINR(subtotal)}</span>
              {discountAmount > 0 && (
                <span className="text-emerald-400">
                  Disc -{formatINR(discountAmount)}
                </span>
              )}
              <span>Tax {formatINR(taxAmount)}</span>
            </div>

            {showReceiptPreview && (
              <div className="pt-2.5 mt-2 border-t border-dashed border-white/[0.14] space-y-1.5 text-[11px] font-mono">
                <div className="text-[10px] font-sans font-semibold text-[#9E99A6]">
                  {activeBusiness.name} · Itemized Preview
                </div>
                <div className="max-h-36 overflow-y-auto space-y-1 pr-1">
                  {cart.map((it) => (
                    <div key={it.cartItemId} className="flex justify-between gap-2">
                      <span className="truncate text-[#E5E2DC]">
                        {it.qty}× {it.name}
                        {it.variantLabel ? ` (${it.variantLabel})` : ''}
                      </span>
                      <span className="tabular-nums shrink-0 font-semibold text-white">
                        {formatINR(it.unitPrice * it.qty)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Payment Method Selector */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {(
              [
                { id: 'cash' as const, label: 'Cash', icon: Banknote },
                { id: 'upi' as const, label: 'UPI / QR', icon: Smartphone },
                { id: 'card' as const, label: 'Card', icon: CreditCard },
                { id: 'split' as const, label: 'Split Pay', icon: ArrowRightLeft },
                ...(hasCredit ? [{ id: 'credit' as const, label: 'Credit', icon: Users }] : []),
              ]
            ).map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPaymentMethod(m.id)}
                  className={`min-h-[42px] flex items-center justify-center gap-2 py-2.5 px-3 rounded-md border text-xs font-semibold transition-colors ${
                    paymentMethod === m.id
                      ? 'border-wine-700 bg-wine-700 text-white dark:bg-wine-600'
                      : 'border-[#DFDCD6] dark:border-[#2E2A35] hover:bg-[#FAF8F5] dark:hover:bg-[#232028]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  {m.label}
                </button>
              );
            })}
          </div>

          {paymentMethod === 'cash' && (
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7A7571] dark:text-[#8E8A96] mb-1.5">
                  Cash Received (₹)
                </label>
                <input
                  type="number"
                  value={cashTendered}
                  onChange={(e) => setCashTendered(e.target.value)}
                  className="qb-input w-full px-3 py-2.5 text-base font-mono font-bold"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {[grandTotal, 500, 1000, 2000, 5000].map((amt, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setCashTendered(String(amt))}
                    className="px-3 py-1.5 min-h-[36px] text-xs font-mono rounded-md border border-[#DFDCD6] dark:border-[#2E2A35] hover:bg-[#EFECE8] dark:hover:bg-[#232028] transition-colors"
                  >
                    {i === 0 ? `Exact (${formatINR(amt)})` : formatINR(amt)}
                  </button>
                ))}
              </div>
              <div className="p-3 rounded-lg bg-[#FAF9F7] dark:bg-[#131216] border border-[#E5E2DC] dark:border-[#24222A] flex justify-between items-center text-xs">
                <span className="text-[#5B5653] dark:text-[#BDB8C4]">Change Due to Customer</span>
                <span className="font-mono font-bold text-sm text-emerald-700 dark:text-emerald-400 tabular-nums">
                  {formatINR(cashChangeDue)}
                </span>
              </div>
            </div>
          )}

          {paymentMethod === 'upi' && (
            <div className="p-4 rounded-lg bg-[#FAF9F7] dark:bg-[#131216] border border-[#E5E2DC] dark:border-[#24222A] text-center space-y-1.5">
              <div className="text-xs font-semibold">UPI / QR Payment Verification</div>
              <div className="text-xl font-bold font-mono text-wine-700 dark:text-[#F09BB2] tabular-nums">
                {formatINR(grandTotal)}
              </div>
              <p className="text-[11px] text-[#7A7571] dark:text-[#8E8A96]">
                Confirm once customer completes GPay / PhonePe / Paytm QR transfer.
              </p>
            </div>
          )}

          {paymentMethod === 'card' && (
            <div className="p-4 rounded-lg bg-[#FAF9F7] dark:bg-[#131216] border border-[#E5E2DC] dark:border-[#24222A] text-center space-y-1.5">
              <div className="text-xs font-semibold">Card POS Terminal Settlement</div>
              <div className="text-xl font-bold font-mono text-wine-700 dark:text-[#F09BB2] tabular-nums">
                {formatINR(grandTotal)}
              </div>
              <p className="text-[11px] text-[#7A7571] dark:text-[#8E8A96]">
                Tap or swipe card on EDC terminal and confirm settlement below.
              </p>
            </div>
          )}

          {paymentMethod === 'split' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7A7571] dark:text-[#8E8A96] mb-1">Cash (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={splitCash}
                    onChange={(e) => setSplitCash(e.target.value)}
                    className="qb-input w-full px-3 py-2 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7A7571] dark:text-[#8E8A96] mb-1">UPI (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={splitUpi}
                    onChange={(e) => setSplitUpi(e.target.value)}
                    className="qb-input w-full px-3 py-2 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7A7571] dark:text-[#8E8A96] mb-1">Card (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={splitCard}
                    onChange={(e) => setSplitCard(e.target.value)}
                    className="qb-input w-full px-3 py-2 text-xs font-mono"
                  />
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-[#FAF9F7] dark:bg-[#131216] border border-[#E5E2DC] dark:border-[#24222A] flex justify-between items-center text-xs">
                <span className="text-[#5B5653] dark:text-[#BDB8C4]">Split Balance Remaining</span>
                <span
                  className={`font-mono font-bold tabular-nums ${
                    splitRemaining === 0
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-amber-700 dark:text-amber-400'
                  }`}
                >
                  {splitRemaining === 0 ? 'Balanced (₹0)' : formatINR(splitRemaining)}
                </span>
              </div>
            </div>
          )}

          {paymentMethod === 'credit' && (
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7A7571] dark:text-[#8E8A96] mb-1.5">
                Select Approved Credit Buyer
              </label>
              <select
                value={selectedCreditCustId}
                onChange={(e) => setSelectedCreditCustId(e.target.value)}
                className="qb-input w-full px-3 py-2.5 text-xs"
              >
                {bizCredits.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} (Bal: {formatINR(c.currentBalance)} / Limit: {formatINR(c.creditLimit)})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setPaymentOpen(false)}
              className="min-h-[42px] px-4 py-2 text-xs font-medium rounded-md border border-[#DFDCD6] dark:border-[#2E2A35]"
            >
              Back
            </button>
            <button
              type="button"
              onClick={handleFinalizeBill}
              className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-5 py-2 text-xs font-semibold rounded-md bg-wine-700 hover:bg-wine-800 dark:bg-wine-600 text-white transition-colors"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              Complete & Print Receipt
            </button>
          </div>
        </div>
      </Modal>

      <ReceiptModal
        bill={completedReceipt}
        business={activeBusiness}
        onClose={() => setCompletedReceipt(null)}
      />
    </div>
  );
};
