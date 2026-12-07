import React from 'react';
import { Printer, X } from 'lucide-react';
import { Bill, Business } from '../../types';
import { formatINR, formatIndianDateTime } from '../../utils/format';

interface ReceiptModalProps {
  bill: Bill | null;
  business: Business;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ bill, business, onClose }) => {
  if (!bill) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-md bg-white dark:bg-[#181519] border border-[#E6E0E2] dark:border-[#2C272E] rounded-t-2xl sm:rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[92dvh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 sm:px-5 sm:py-3.5 border-b border-[#EAE4E6] dark:border-[#2A252C] shrink-0">
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-[#1C1719] dark:text-[#F4EFF1] font-display truncate">
              Thermal Receipt Preview
            </h3>
            <p className="text-[11px] text-[#6B5E63] dark:text-[#A3969B] truncate">
              80mm POS Format · {bill.billNumber}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 -mr-1 rounded-lg text-[#6B5E63] dark:text-[#A3969B] hover:bg-[#F4EEF0] dark:hover:bg-[#262128]"
            aria-label="Close receipt"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3.5 sm:p-5 overflow-y-auto bg-[#F4F1F2] dark:bg-[#110F12] flex justify-center flex-1 min-h-0">
          <div
            id="quickbill-thermal-receipt"
            className="w-full max-w-[320px] bg-white text-[#141414] border border-dashed border-[#C9C1C4] p-5 font-mono text-[11px] leading-relaxed shadow-sm"
          >
            <div className="text-center border-b border-dashed border-[#999] pb-3 mb-3">
              <div className="text-sm font-bold tracking-tight uppercase">{business.name}</div>
              <div className="text-[10px] text-[#444] mt-0.5">{business.address}</div>
              <div className="text-[10px] text-[#444] mt-0.5">
                GSTIN: {business.gstin}
              </div>
              <div className="text-[10px] text-[#444]">
                Excise Lic: {business.exciseLicense}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-y-0.5 text-[10px] border-b border-dashed border-[#999] pb-2.5 mb-2.5">
              <div>Bill No: <strong>{bill.billNumber}</strong></div>
              <div className="text-right">{formatIndianDateTime(bill.createdAt)}</div>
              <div>Cashier: {bill.staffName}</div>
              <div className="text-right">
                {bill.tableName ? `Table: ${bill.tableName}` : `Mode: ${bill.billingSource.toUpperCase()}`}
              </div>
              {bill.customerName && (
                <div className="col-span-2">Customer: {bill.customerName}</div>
              )}
              {bill.status !== 'completed' && (
                <div className="col-span-2 text-center font-bold text-red-700 border border-red-700 py-0.5 mt-1">
                  STATUS: {bill.status.toUpperCase()}
                </div>
              )}
            </div>

            <table className="w-full text-[10px] border-b border-dashed border-[#999] pb-2 mb-2">
              <thead>
                <tr className="border-b border-[#CCC] text-left">
                  <th className="py-1 font-semibold">Item</th>
                  <th className="py-1 text-center font-semibold">Qty</th>
                  <th className="py-1 text-right font-semibold">Amt</th>
                </tr>
              </thead>
              <tbody>
                {bill.items.map((item) => (
                  <tr key={item.cartItemId} className="align-top">
                    <td className="py-1 pr-1">
                      <div className="font-medium">{item.name}</div>
                      {item.variantLabel && (
                        <div className="text-[9px] text-[#555]">{item.variantLabel}</div>
                      )}
                    </td>
                    <td className="py-1 text-center tabular-nums">{item.qty}</td>
                    <td className="py-1 text-right tabular-nums">
                      {formatINR(item.unitPrice * item.qty)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="space-y-1 text-[11px] border-b border-dashed border-[#999] pb-2.5 mb-2.5">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatINR(bill.subtotal)}</span>
              </div>
              {bill.discountAmount > 0 && (
                <div className="flex justify-between">
                  <span>Discount ({bill.discountPercent}%)</span>
                  <span className="tabular-nums">-{formatINR(bill.discountAmount)}</span>
                </div>
              )}
              {bill.taxAmount > 0 && (
                <div className="flex justify-between">
                  <span>GST / VAT</span>
                  <span className="tabular-nums">{formatINR(bill.taxAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-xs font-bold pt-1 border-t border-[#CCC]">
                <span>GRAND TOTAL</span>
                <span className="tabular-nums">{formatINR(bill.totalAmount)}</span>
              </div>
            </div>

            <div className="text-[10px] border-b border-dashed border-[#999] pb-2.5 mb-2.5">
              <div className="flex justify-between">
                <span>Payment Mode</span>
                <span className="uppercase font-semibold">{bill.paymentMethod}</span>
              </div>
              {bill.paymentMethod === 'split' && bill.splitDetail && (
                <div className="text-[9px] text-[#555] mt-1">
                  Cash: {formatINR(bill.splitDetail.cash)} · UPI: {formatINR(bill.splitDetail.upi)} · Card: {formatINR(bill.splitDetail.card)}
                </div>
              )}
            </div>

            <div className="text-center text-[10px] text-[#444] space-y-1">
              <p>{business.receiptFooter}</p>
              <p className="text-[9px] text-[#777]">Powered by QuickBill POS</p>
            </div>
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-[#EAE4E6] dark:border-[#2A252C] flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium rounded-lg border border-[#DDD5D8] dark:border-[#332C35] text-[#3F3539] dark:text-[#D7CDD1] hover:bg-[#F2ECEE] dark:hover:bg-[#241F26] transition-colors"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-wine-700 hover:bg-wine-800 dark:bg-wine-600 dark:hover:bg-wine-500 text-white transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Receipt
          </button>
        </div>
      </div>
    </div>
  );
};
