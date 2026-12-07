import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Employee, Expense } from '../../types';
import { formatINR, formatIndianDate } from '../../utils/format';
import { Modal } from '../../components/common/Modal';
import { PageHeader, StatusIndicator, Surface } from '../../components/common/DesignSystem';

export const EmployeeManagementPage: React.FC = () => {
  const { activeBusiness, employees, addEmployee, updateEmployee } = useApp();
  const bizEmployees = employees.filter((e) => e.businessId === activeBusiness.id);

  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [role, setRole] = useState<Employee['role']>('Cashier');
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('5678');
  const [maxDiscountPercent, setMaxDiscountPercent] = useState('5');
  const [canCancelBill, setCanCancelBill] = useState(false);
  const [canAllowCredit, setCanAllowCredit] = useState(false);
  const [salary, setSalary] = useState('20000');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    addEmployee({
      businessId: activeBusiness.id,
      name: name.trim(),
      role,
      phone: phone.trim() || '+91 98450 11122',
      pin: pin.trim() || '1234',
      status: 'active',
      maxDiscountPercent: Number(maxDiscountPercent) || 0,
      canCancelBill,
      canAllowCredit,
      shiftPreference: 'Evening',
      monthlySalary: Number(salary) || 18000,
    });
    setOpen(false);
    setName('');
    setPhone('');
  };

  return (
    <div className="space-y-5 min-w-0">
      <PageHeader
        title="Employee Management"
        description="Control POS login PINs, maximum discount permissions, and return/cancellation rights."
        actions={
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[38px] text-xs font-semibold rounded-md bg-wine-700 hover:bg-wine-800 dark:bg-wine-600 text-white"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Staff Member
          </button>
        }
      />

      <Surface className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#ECE9E4] dark:border-[#26232B] bg-[#FAF9F7] dark:bg-[#131216] text-[11px] font-semibold text-[#665F68] dark:text-[#9E97A1]">
                <th className="py-3 px-4">Staff Member</th>
                <th className="py-3 px-4">Role & Shift</th>
                <th className="py-3 px-4">POS PIN</th>
                <th className="py-3 px-4 text-right">Max Discount</th>
                <th className="py-3 px-4">Cancel / Return</th>
                <th className="py-3 px-4 text-right">Monthly Salary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EDE8] dark:divide-[#242129] text-xs">
              {bizEmployees.map((emp) => (
                <tr key={emp.id} className="hover:bg-[#FAF8F6] dark:hover:bg-[#1C1A21] transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-semibold text-[#18161A] dark:text-white">{emp.name}</div>
                    <div className="text-[11px] text-[#6E6770] dark:text-[#98919B]">{emp.phone}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div>{emp.role}</div>
                    <div className="text-[11px] text-[#6E6770] dark:text-[#98919B]">
                      {emp.shiftPreference} Shift
                    </div>
                  </td>
                  <td className="py-3 px-4 font-mono">{emp.pin}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">
                    {emp.maxDiscountPercent}%
                  </td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => updateEmployee(emp.id, { canCancelBill: !emp.canCancelBill })}
                      className="hover:opacity-80 transition-opacity"
                    >
                      <StatusIndicator
                        label={emp.canCancelBill ? 'Permitted' : 'Restricted'}
                        tone={emp.canCancelBill ? 'success' : 'neutral'}
                      />
                    </button>
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold">
                    {formatINR(emp.monthlySalary)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Surface>

      <Modal open={open} onClose={() => setOpen(false)} title="Add Staff Member" size="sm">
        <form onSubmit={handleSave} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium mb-1">Full Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as Employee['role'])}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
              >
                <option value="Cashier">Cashier</option>
                <option value="Senior Cashier">Senior Cashier</option>
                <option value="Manager">Manager</option>
                <option value="Bartender">Bartender</option>
                <option value="Floor Captain">Floor Captain</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">4-Digit POS PIN</label>
              <input
                type="text"
                maxLength={4}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Max Discount (%)</label>
              <input
                type="number"
                min="0"
                max="50"
                value={maxDiscountPercent}
                onChange={(e) => setMaxDiscountPercent(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Salary (₹)</label>
              <input
                type="number"
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={canCancelBill}
              onChange={(e) => setCanCancelBill(e.target.checked)}
              className="accent-[#7A1C35]"
            />
            Allow bill returns & cancellations
          </label>
          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={canAllowCredit}
              onChange={(e) => setCanAllowCredit(e.target.checked)}
              className="accent-[#7A1C35]"
            />
            Allow customer credit sales
          </label>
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
              Save Employee
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export const ExpenseManagementPage: React.FC = () => {
  const { activeBusiness, expenses, addExpense } = useApp();
  const bizExpenses = expenses.filter((e) => e.businessId === activeBusiness.id);
  const totalExp = bizExpenses.reduce((s, e) => s + e.amount, 0);

  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<Expense['category']>('Utilities');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState<Expense['paymentMode']>('cash');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    addExpense({
      businessId: activeBusiness.id,
      date: new Date().toISOString().slice(0, 10),
      category,
      description: description.trim(),
      amount: Number(amount) || 0,
      paymentMode,
      recordedBy: activeBusiness.ownerName,
    });
    setOpen(false);
    setDescription('');
    setAmount('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight font-display">Expense Management</h1>
          <p className="text-sm text-[#6B5E63] dark:text-[#A3969B] mt-1">
            Total recorded expenses:{' '}
            <strong className="font-mono text-[#1C1719] dark:text-white">{formatINR(totalExp)}</strong>
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-wine-700 hover:bg-wine-800 dark:bg-wine-600 text-white self-start"
        >
          <Plus className="w-3.5 h-3.5" />
          Log Expense
        </button>
      </div>

      <div className="bg-white dark:bg-[#171519] border border-[#EAE4E6] dark:border-[#262128] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#EAE4E6] dark:border-[#262128] bg-[#FAF8F8] dark:bg-[#131115] text-[11px] font-semibold text-[#6F6166] dark:text-[#9A8D93]">
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4">Mode</th>
                <th className="py-3 px-4 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EAEB] dark:divide-[#241F26] text-xs">
              {bizExpenses.map((ex) => (
                <tr key={ex.id} className="hover:bg-[#FAF6F7] dark:hover:bg-[#1C181F]">
                  <td className="py-3 px-4 font-mono">{formatIndianDate(ex.date)}</td>
                  <td className="py-3 px-4 font-medium">{ex.category}</td>
                  <td className="py-3 px-4 text-[#4F4348] dark:text-[#C5B9BE]">{ex.description}</td>
                  <td className="py-3 px-4 uppercase">{ex.paymentMode}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold">
                    {formatINR(ex.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Record Operating Expense" size="sm">
        <form onSubmit={handleSave} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Expense['category'])}
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
            >
              <option value="Kitchen & Mixers">Kitchen & Mixers</option>
              <option value="Utilities">Utilities</option>
              <option value="Excise & License">Excise & License</option>
              <option value="Staff & Welfare">Staff & Welfare</option>
              <option value="Maintenance">Maintenance</option>
              <option value="Packaging">Packaging</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Description *</label>
            <input
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Amount (₹) *</label>
              <input
                type="number"
                min="1"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Payment Mode</label>
              <select
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value as Expense['paymentMode'])}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
              >
                <option value="cash">Cash</option>
                <option value="upi">UPI</option>
                <option value="bank">Bank Transfer</option>
              </select>
            </div>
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
              Save Expense
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export const PaymentManagementPage: React.FC = () => {
  const { activeBusiness, bills, creditCustomers, settleCustomerCredit, addCreditCustomer } = useApp();
  const hasCredit = activeBusiness.enabledModules.includes('credit_management');
  const bizBills = bills.filter(
    (b) => b.businessId === activeBusiness.id && b.status === 'completed'
  );
  const bizCredits = creditCustomers.filter((c) => c.businessId === activeBusiness.id);

  const [settleTarget, setSettleTarget] = useState<string | null>(null);
  const [settleAmt, setSettleAmt] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custLimit, setCustLimit] = useState('25000');

  const totals = {
    cash: bizBills.reduce((s, b) => s + (b.paymentMethod === 'cash' ? b.totalAmount : b.splitDetail?.cash || 0), 0),
    upi: bizBills.reduce((s, b) => s + (b.paymentMethod === 'upi' ? b.totalAmount : b.splitDetail?.upi || 0), 0),
    card: bizBills.reduce((s, b) => s + (b.paymentMethod === 'card' ? b.totalAmount : b.splitDetail?.card || 0), 0),
    credit: bizBills.reduce((s, b) => s + (b.paymentMethod === 'credit' ? b.totalAmount : 0), 0),
  };

  const handleSettle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!settleTarget) return;
    settleCustomerCredit(settleTarget, Number(settleAmt) || 0);
    setSettleTarget(null);
    setSettleAmt('');
  };

  const handleAddCust = (e: React.FormEvent) => {
    e.preventDefault();
    addCreditCustomer({
      businessId: activeBusiness.id,
      name: custName.trim(),
      phone: custPhone.trim(),
      creditLimit: Number(custLimit) || 20000,
      currentBalance: 0,
      lastPaymentDate: new Date().toISOString().slice(0, 10),
    });
    setAddOpen(false);
    setCustName('');
    setCustPhone('');
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="qb-page-title">
          Payment {hasCredit ? '& Customer Credit' : 'Settlements'}
        </h1>
        <p className="text-xs sm:text-sm text-[#6B5E63] dark:text-[#A3969B] mt-0.5">
          Channel-wise collection totals across Cash, UPI, Card{hasCredit ? ', and customer credit accounts.' : '.'}
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4">
        {[
          ['Cash Collected', totals.cash],
          ['UPI Settlements', totals.upi],
          ['Card Terminals', totals.card],
          ['Credit Billed', totals.credit],
        ].map(([label, val]) => (
          <div
            key={String(label)}
            className="bg-white dark:bg-[#171519] border border-[#EAE4E6] dark:border-[#262128] rounded-xl p-3.5 sm:p-5 flex flex-col justify-between min-w-0"
          >
            <div className="text-[11px] sm:text-xs text-[#6F6166] dark:text-[#9A8D93]">{label}</div>
            <div className="qb-kpi-value mt-1.5 truncate">
              {formatINR(Number(val))}
            </div>
          </div>
        ))}
      </div>

      {hasCredit && (
        <div className="bg-white dark:bg-[#171519] border border-[#EAE4E6] dark:border-[#262128] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#EAE4E6] dark:border-[#262128] flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold font-display">Customer Credit Accounts (Khata)</h2>
              <p className="text-xs text-[#75676C] dark:text-[#9A8D93]">
                Track approved regular buyer credit limits and record settlements
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-wine-700 text-white"
            >
              <Plus className="w-3.5 h-3.5" />
              New Account
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EAE4E6] dark:border-[#262128] bg-[#FAF8F8] dark:bg-[#131115] text-[11px] font-semibold text-[#6F6166] dark:text-[#9A8D93]">
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4 text-right">Credit Limit</th>
                  <th className="py-3 px-4 text-right">Outstanding</th>
                  <th className="py-3 px-4">Last Payment</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EAEB] dark:divide-[#241F26] text-xs">
                {bizCredits.map((c) => (
                  <tr key={c.id} className="hover:bg-[#FAF6F7] dark:hover:bg-[#1C181F]">
                    <td className="py-3 px-4">
                      <div className="font-semibold">{c.name}</div>
                      <div className="text-[11px] text-[#75676C] dark:text-[#9A8D93]">{c.phone}</div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">
                      {formatINR(c.creditLimit)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-wine-700 dark:text-[#E88FA6]">
                      {formatINR(c.currentBalance)}
                    </td>
                    <td className="py-3 px-4 font-mono">{formatIndianDate(c.lastPaymentDate)}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSettleTarget(c.id);
                          setSettleAmt(String(c.currentBalance));
                        }}
                        className="text-xs font-medium text-wine-700 dark:text-[#E88FA6] hover:underline"
                      >
                        Receive Payment
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={Boolean(settleTarget)} onClose={() => setSettleTarget(null)} title="Record Credit Settlement" size="sm">
        <form onSubmit={handleSettle} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1">Amount Received (₹) *</label>
            <input
              type="number"
              min="1"
              required
              value={settleAmt}
              onChange={(e) => setSettleAmt(e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setSettleTarget(null)} className="px-3.5 py-2 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34]">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 text-xs font-semibold rounded-lg bg-wine-700 text-white">
              Confirm Payment
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Credit Customer" size="sm">
        <form onSubmit={handleAddCust} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium mb-1">Customer / Company Name *</label>
            <input type="text" required value={custName} onChange={(e) => setCustName(e.target.value)} className="w-full px-3 py-2 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Mobile *</label>
            <input type="tel" required value={custPhone} onChange={(e) => setCustPhone(e.target.value)} className="w-full px-3 py-2 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Approved Credit Limit (₹)</label>
            <input type="number" value={custLimit} onChange={(e) => setCustLimit(e.target.value)} className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014]" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setAddOpen(false)} className="px-3.5 py-2 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34]">Cancel</button>
            <button type="submit" className="px-4 py-2 text-xs font-semibold rounded-lg bg-wine-700 text-white">Create Account</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
