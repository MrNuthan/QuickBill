import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  ExternalLink,
  Plus,
  Search,
  Sliders,
  Power,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DEFAULT_MODULES_BY_TYPE, MODULE_CATALOG, SUBSCRIPTION_PLANS } from '../../data/seedData';
import { BusinessType, ModuleKey, SubscriptionPlanId } from '../../types';
import { formatINR, formatIndianDate } from '../../utils/format';
import { EmptyState } from '../../components/common/ToastContainer';
import {
  PageHeader,
  SearchInput,
  SegmentedControl,
  StatusIndicator,
  Surface,
} from '../../components/common/DesignSystem';

interface BusinessesListProps {
  onNavigate: (page: string, businessId?: string) => void;
}

export const BusinessesList: React.FC<BusinessesListProps> = ({ onNavigate }) => {
  const { businesses, toggleBusinessStatus, setActiveBusinessId, setPortal } = useApp();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | BusinessType>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  const filtered = businesses.filter((b) => {
    const matchesSearch =
      b.name.toLowerCase().includes(search.toLowerCase()) ||
      b.ownerName.toLowerCase().includes(search.toLowerCase()) ||
      b.city.toLowerCase().includes(search.toLowerCase()) ||
      b.code.toLowerCase().includes(search.toLowerCase());
    const matchesType = typeFilter === 'all' || b.type === typeFilter;
    const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  const openInPortal = (bizId: string, target: 'owner' | 'staff') => {
    setActiveBusinessId(bizId);
    setPortal(target);
  };

  return (
    <div className="space-y-5 min-w-0">
      <PageHeader
        title="Registered Businesses"
        description="Manage Bar & Liquor Shop customer accounts, active status, and launch their live portals."
        actions={
          <button
            type="button"
            onClick={() => onNavigate('register-business')}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[38px] text-xs font-semibold rounded-md bg-wine-700 hover:bg-wine-800 dark:bg-wine-600 dark:hover:bg-wine-500 text-white transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Register New Business
          </button>
        }
      />

      {/* Filters */}
      <Surface className="p-3 sm:p-4 flex flex-col md:flex-row items-stretch md:items-center gap-2.5 sm:gap-3">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search business, owner, city or code..."
          className="flex-1"
        />

        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl<'all' | BusinessType>
            value={typeFilter}
            onChange={setTypeFilter}
            options={[
              { value: 'all', label: 'All' },
              { value: 'bar', label: 'Bar / Pub' },
              { value: 'liquor_shop', label: 'Liquor Shop' },
            ]}
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')}
            className="qb-input px-2.5 py-2 text-xs min-h-[36px]"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>
        </div>
      </Surface>

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No businesses match your filter"
          description="Try adjusting your search query or register a new Bar or Liquor Shop account."
          actionLabel="Register Business"
          onAction={() => onNavigate('register-business')}
        />
      ) : (
        <Surface className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#ECE9E4] dark:border-[#26232B] bg-[#FAF9F7] dark:bg-[#131216] text-[11px] font-semibold text-[#665F68] dark:text-[#9E97A1]">
                  <th className="py-2.5 px-4">Business & Code</th>
                  <th className="py-2.5 px-3 hidden md:table-cell">Owner Contact</th>
                  <th className="py-2.5 px-3 hidden sm:table-cell">Type & Plan</th>
                  <th className="py-2.5 px-3 hidden lg:table-cell">Modules</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EDE8] dark:divide-[#242129] text-xs">
                {filtered.map((biz) => (
                  <tr
                    key={biz.id}
                    className="hover:bg-[#FAF8F6] dark:hover:bg-[#1C1A21] transition-colors"
                  >
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => onNavigate('business-details', biz.id)}
                        className="font-semibold text-[#18161A] dark:text-[#F4F2F0] hover:text-wine-700 dark:hover:text-[#F09BB2] text-left leading-snug"
                      >
                        {biz.name}
                      </button>
                      <div className="text-[11px] text-[#6E6770] dark:text-[#98919B] font-mono">
                        {biz.code} · {biz.city}
                      </div>
                      <div className="sm:hidden text-[11px] text-[#665F68] dark:text-[#9E97A1] mt-0.5">
                        {biz.type === 'bar' ? 'Bar' : 'Liquor'} · {formatINR(biz.monthlyFee)}/mo
                      </div>
                    </td>
                    <td className="py-3 px-3 hidden md:table-cell">
                      <div className="font-medium text-[#242026] dark:text-[#E4DFE6]">
                        {biz.ownerName}
                      </div>
                      <div className="text-[11px] text-[#6E6770] dark:text-[#98919B]">
                        {biz.ownerPhone}
                      </div>
                    </td>
                    <td className="py-3 px-3 hidden sm:table-cell whitespace-nowrap">
                      <div className="font-medium">
                        {biz.type === 'bar' ? 'Bar / Pub' : 'Liquor Shop'}
                      </div>
                      <div className="text-[11px] text-[#6E6770] dark:text-[#98919B] capitalize">
                        {biz.planId} · {formatINR(biz.monthlyFee)}/mo
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono tabular-nums hidden lg:table-cell whitespace-nowrap">
                      {biz.enabledModules.length} enabled
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <StatusIndicator
                        label={biz.status === 'active' ? 'Active' : 'Inactive'}
                        tone={biz.status === 'active' ? 'success' : 'warning'}
                      />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onNavigate('business-config', biz.id)}
                          className="px-2.5 py-1.5 text-[11px] font-medium rounded-md border border-[#DFDCD6] dark:border-[#302C37] bg-white dark:bg-[#1B1920] hover:bg-[#F2F0EC] dark:hover:bg-[#25222B] whitespace-nowrap"
                        >
                          Modules
                        </button>
                        <button
                          type="button"
                          onClick={() => openInPortal(biz.id, 'owner')}
                          className="px-2.5 py-1.5 text-[11px] font-semibold rounded-md bg-[#FBF3F5] dark:bg-[#2A151E] text-wine-700 dark:text-[#F09BB2] hover:bg-wine-100 dark:hover:bg-[#381C28] whitespace-nowrap"
                        >
                          Owner
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleBusinessStatus(biz.id)}
                          className="p-1.5 rounded-md border border-[#DFDCD6] dark:border-[#302C37] text-[#665F68] dark:text-[#9E97A1] hover:text-wine-700 dark:hover:text-[#F09BB2]"
                          title={biz.status === 'active' ? 'Deactivate business' : 'Activate business'}
                        >
                          <Power className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Surface>
      )}
    </div>
  );
};

interface RegisterBusinessProps {
  onRegistered: (bizId: string) => void;
  onCancel: () => void;
}

export const RegisterBusinessPage: React.FC<RegisterBusinessProps> = ({
  onRegistered,
  onCancel,
}) => {
  const { registerBusiness, notify } = useApp();
  const [name, setName] = useState('');
  const [type, setType] = useState<BusinessType>('bar');
  const [ownerName, setOwnerName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [city, setCity] = useState('Bengaluru');
  const [address, setAddress] = useState('');
  const [gstin, setGstin] = useState('');
  const [exciseLicense, setExciseLicense] = useState('');
  const [planId, setPlanId] = useState<SubscriptionPlanId>('pro');
  const [selectedModules, setSelectedModules] = useState<ModuleKey[]>([
    ...DEFAULT_MODULES_BY_TYPE.bar,
  ]);
  const [error, setError] = useState('');

  const handleTypeChange = (nextType: BusinessType) => {
    setType(nextType);
    setSelectedModules([...DEFAULT_MODULES_BY_TYPE[nextType]]);
  };

  const toggleMod = (key: ModuleKey) => {
    if (key === 'billing') return; // Billing is always required
    setSelectedModules((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !ownerName.trim() || !ownerEmail.trim()) {
      setError('Please complete Business Name, Owner Name, and Owner Email.');
      notify('Please fill required business & owner details.', 'error');
      return;
    }
    setError('');
    const created = registerBusiness({
      name,
      type,
      ownerName,
      ownerEmail,
      ownerPhone: ownerPhone || '+91 98450 11223',
      city,
      address: address || `${city}, Karnataka`,
      gstin,
      exciseLicense,
      planId,
      enabledModules: selectedModules,
    });
    onRegistered(created.id);
  };

  const availableModules = MODULE_CATALOG.filter(
    (m) => m.category === 'core' || m.category === type
  );

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B5E63] dark:text-[#A3969B] hover:text-wine-700 dark:hover:text-[#E88FA6] mb-3"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Businesses
        </button>
        <h1 className="text-2xl font-bold tracking-tight font-display">Register New Business</h1>
        <p className="text-sm text-[#6B5E63] dark:text-[#A3969B] mt-1">
          Onboard a new Bar / Pub or Liquor Shop, create the owner account, choose a plan, and configure initial modules.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="p-3.5 rounded-lg border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 text-xs text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        {/* Section 1: Business Type & Identity */}
        <div className="bg-white dark:bg-[#171519] border border-[#EAE4E6] dark:border-[#262128] rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-sm font-semibold font-display">1. Business Category & Identity</h2>
            <p className="text-xs text-[#75676C] dark:text-[#9A8D93] mt-0.5">
              Selecting the category automatically loads recommended POS workflows and excise fields.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(
              [
                {
                  id: 'bar' as const,
                  title: 'Bar / Pub / Restobar',
                  desc: 'Table management, 30/60/90ml peg pours, Food & Beverage orders, KOT dispatch, CL-9.',
                },
                {
                  id: 'liquor_shop' as const,
                  title: 'Liquor Shop / Wine Store',
                  desc: 'High-speed bottle billing, EAN barcode scanning, brand catalogue, customer credit, CL-2.',
                },
              ]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleTypeChange(opt.id)}
                className={`p-4 rounded-xl border text-left transition-colors ${
                  type === opt.id
                    ? 'border-wine-700 dark:border-[#D86485] bg-[#FDF3F5] dark:bg-[#2A151E]'
                    : 'border-[#E2D9DC] dark:border-[#2E2830] hover:bg-[#FAF6F7] dark:hover:bg-[#1D1920]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">{opt.title}</span>
                  {type === opt.id && (
                    <Check className="w-4 h-4 text-wine-700 dark:text-[#E88FA6]" />
                  )}
                </div>
                <p className="text-xs text-[#6B5E63] dark:text-[#A3969B] mt-1 leading-relaxed">
                  {opt.desc}
                </p>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1.5">Business Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={type === 'bar' ? 'e.g., Sapphire Lounge & Bar' : 'e.g., Deccan Fine Wines'}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014] focus:outline-none focus:border-wine-700"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5">City</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Bengaluru"
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014] focus:outline-none focus:border-wine-700"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium mb-1.5">Store Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street, Area, PIN Code"
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014] focus:outline-none focus:border-wine-700"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5">GSTIN</label>
              <input
                type="text"
                value={gstin}
                onChange={(e) => setGstin(e.target.value)}
                placeholder="29AABCU9603R1ZM"
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014] focus:outline-none focus:border-wine-700"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5">Excise License No.</label>
              <input
                type="text"
                value={exciseLicense}
                onChange={(e) => setExciseLicense(e.target.value)}
                placeholder={type === 'bar' ? 'CL-9/BLR/2026/0841' : 'CL-2/BLR/2026/1290'}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014] focus:outline-none focus:border-wine-700"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Owner Account */}
        <div className="bg-white dark:bg-[#171519] border border-[#EAE4E6] dark:border-[#262128] rounded-xl p-6 space-y-4">
          <h2 className="text-sm font-semibold font-display">2. Business Owner Account</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1.5">Owner Full Name *</label>
              <input
                type="text"
                required
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="e.g., Suresh Gowda"
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014] focus:outline-none focus:border-wine-700"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5">Owner Email *</label>
              <input
                type="email"
                required
                value={ownerEmail}
                onChange={(e) => setOwnerEmail(e.target.value)}
                placeholder="owner@business.in"
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014] focus:outline-none focus:border-wine-700"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5">Mobile Number</label>
              <input
                type="tel"
                value={ownerPhone}
                onChange={(e) => setOwnerPhone(e.target.value)}
                placeholder="+91 98450 00000"
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-[#FAF8F8] dark:bg-[#121014] focus:outline-none focus:border-wine-700"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Subscription Plan */}
        <div className="bg-white dark:bg-[#171519] border border-[#EAE4E6] dark:border-[#262128] rounded-xl p-6 space-y-4">
          <h2 className="text-sm font-semibold font-display">3. Subscription Plan</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {SUBSCRIPTION_PLANS.map((plan) => (
              <button
                key={plan.id}
                type="button"
                onClick={() => setPlanId(plan.id)}
                className={`p-4 rounded-xl border text-left transition-colors ${
                  planId === plan.id
                    ? 'border-wine-700 dark:border-[#D86485] bg-[#FDF3F5] dark:bg-[#2A151E]'
                    : 'border-[#E2D9DC] dark:border-[#2E2830] hover:bg-[#FAF6F7] dark:hover:bg-[#1D1920]'
                }`}
              >
                <div className="text-xs font-semibold">{plan.name}</div>
                <div className="text-lg font-bold font-mono tabular-nums mt-1">
                  {formatINR(plan.monthlyPrice)}
                  <span className="text-[11px] font-normal text-[#75676C] dark:text-[#9A8D93]">/mo</span>
                </div>
                <div className="text-[11px] text-[#6B5E63] dark:text-[#A3969B] mt-1">
                  Up to {plan.maxTerminals} POS · {plan.maxStaff} staff
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Section 4: Initial Modules */}
        <div className="bg-white dark:bg-[#171519] border border-[#EAE4E6] dark:border-[#262128] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold font-display">4. Initial Enabled Modules</h2>
              <p className="text-xs text-[#75676C] dark:text-[#9A8D93]">
                {selectedModules.length} modules selected for this {type === 'bar' ? 'Bar / Pub' : 'Liquor Shop'}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {availableModules.map((mod) => {
              const checked = selectedModules.includes(mod.key);
              const locked = mod.key === 'billing';
              return (
                <label
                  key={mod.key}
                  className={`flex items-start gap-2.5 p-3 rounded-lg border cursor-pointer transition-colors ${
                    checked
                      ? 'border-wine-700/50 dark:border-[#D86485]/60 bg-[#FDF7F8] dark:bg-[#24141B]'
                      : 'border-[#E8E1E3] dark:border-[#2A242D]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={locked}
                    onChange={() => toggleMod(mod.key)}
                    className="mt-0.5 accent-[#7A1C35]"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold leading-tight">{mod.name}</div>
                    <div className="text-[11px] text-[#75676C] dark:text-[#9A8D93] mt-0.5 leading-snug">
                      {locked ? 'Core required module' : mod.category === 'core' ? 'Core module' : type === 'bar' ? 'Bar module' : 'Liquor Shop module'}
                    </div>
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-xs font-medium rounded-lg border border-[#DDD5D8] dark:border-[#322B34] text-[#4B3F44] dark:text-[#D1C6CB] hover:bg-[#F3ECEE] dark:hover:bg-[#231E25]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 text-xs font-semibold rounded-lg bg-wine-700 hover:bg-wine-800 dark:bg-wine-600 dark:hover:bg-wine-500 text-white transition-colors"
          >
            Register & Provision Business
          </button>
        </div>
      </form>
    </div>
  );
};

interface BusinessDetailsProps {
  businessId: string;
  onNavigate: (page: string, businessId?: string) => void;
}

export const BusinessDetailsPage: React.FC<BusinessDetailsProps> = ({
  businessId,
  onNavigate,
}) => {
  const {
    businesses,
    bills,
    products,
    employees,
    toggleBusinessStatus,
    setActiveBusinessId,
    setPortal,
  } = useApp();

  const biz = businesses.find((b) => b.id === businessId) || businesses[0];
  if (!biz) return null;

  const bizBills = bills.filter((b) => b.businessId === biz.id && b.status === 'completed');
  const bizProducts = products.filter((p) => p.businessId === biz.id);
  const bizEmployees = employees.filter((e) => e.businessId === biz.id);
  const totalSales = bizBills.reduce((s, b) => s + b.totalAmount, 0);

  const launchPortal = (target: 'owner' | 'staff') => {
    setActiveBusinessId(biz.id);
    setPortal(target);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => onNavigate('businesses')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B5E63] dark:text-[#A3969B] hover:text-wine-700 dark:hover:text-[#E88FA6] mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Businesses
          </button>
          <h1 className="text-2xl font-bold tracking-tight font-display">{biz.name}</h1>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B5E63] dark:text-[#A3969B] mt-1">
            <span className="font-mono">{biz.code}</span>
            <span>·</span>
            <span>{biz.type === 'bar' ? 'Bar / Pub' : 'Liquor Shop'}</span>
            <span>·</span>
            <span
              className={
                biz.status === 'active'
                  ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                  : 'text-amber-700 dark:text-amber-400 font-semibold'
              }
            >
              {biz.status === 'active' ? 'Active' : 'Inactive'}
            </span>
            <span>·</span>
            <span>Registered {formatIndianDate(biz.registeredAt)}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('business-config', biz.id)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-[#DDD5D8] dark:border-[#322B34] bg-white dark:bg-[#171519] hover:bg-[#F4EEF0] dark:hover:bg-[#231E25]"
          >
            <Sliders className="w-3.5 h-3.5" />
            Configure Modules
          </button>
          <button
            type="button"
            onClick={() => launchPortal('owner')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-wine-700 hover:bg-wine-800 dark:bg-wine-600 dark:hover:bg-wine-500 text-white"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Open Owner Portal
          </button>
          <button
            type="button"
            onClick={() => launchPortal('staff')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-wine-700/40 dark:border-[#D86485]/40 text-wine-700 dark:text-[#F09BB2] hover:bg-[#FDF3F5] dark:hover:bg-[#2B1720]"
          >
            Open Staff POS
          </button>
        </div>
      </div>

      {/* Summary Stats: 2-col mobile, 4-col tablet/desktop */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4">
        <div className="bg-white dark:bg-[#171519] border border-[#EAE4E6] dark:border-[#262128] rounded-xl p-3.5 sm:p-4 flex flex-col justify-between min-w-0">
          <div className="text-[11px] sm:text-xs text-[#6F6166] dark:text-[#9D9096]">Subscription Fee</div>
          <div className="qb-kpi-value mt-1.5 truncate">
            {formatINR(biz.monthlyFee)}/mo
          </div>
          <div className="text-[11px] text-[#7B6D73] dark:text-[#95888E] capitalize mt-1 truncate">
            {biz.planId} · {formatIndianDate(biz.renewalDate)}
          </div>
        </div>
        <div className="bg-white dark:bg-[#171519] border border-[#EAE4E6] dark:border-[#262128] rounded-xl p-3.5 sm:p-4 flex flex-col justify-between min-w-0">
          <div className="text-[11px] sm:text-xs text-[#6F6166] dark:text-[#9D9096]">Enabled Modules</div>
          <div className="qb-kpi-value mt-1.5">
            {biz.enabledModules.length}
          </div>
          <div className="text-[11px] text-[#7B6D73] dark:text-[#95888E] mt-1 truncate">
            Live across Owner & POS
          </div>
        </div>
        <div className="bg-white dark:bg-[#171519] border border-[#EAE4E6] dark:border-[#262128] rounded-xl p-3.5 sm:p-4 flex flex-col justify-between min-w-0">
          <div className="text-[11px] sm:text-xs text-[#6F6166] dark:text-[#9D9096]">Catalogue & Staff</div>
          <div className="qb-kpi-value mt-1.5 truncate">
            {bizProducts.length} / {bizEmployees.length}
          </div>
          <div className="text-[11px] text-[#7B6D73] dark:text-[#95888E] mt-1 truncate">
            SKUs & Staff provisioned
          </div>
        </div>
        <div className="bg-white dark:bg-[#171519] border border-[#EAE4E6] dark:border-[#262128] rounded-xl p-3.5 sm:p-4 flex flex-col justify-between min-w-0">
          <div className="text-[11px] sm:text-xs text-[#6F6166] dark:text-[#9D9096]">Demo Recorded Sales</div>
          <div className="qb-kpi-value mt-1.5 truncate">
            {formatINR(totalSales)}
          </div>
          <div className="text-[11px] text-[#7B6D73] dark:text-[#95888E] mt-1 truncate">
            Across {bizBills.length} bills
          </div>
        </div>
      </div>

      {/* Info & Active Modules */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-[#171519] border border-[#EAE4E6] dark:border-[#262128] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold font-display">Account & Compliance Profile</h2>
            <button
              type="button"
              onClick={() => toggleBusinessStatus(biz.id)}
              className="text-xs font-medium text-wine-700 dark:text-[#E88FA6] hover:underline"
            >
              {biz.status === 'active' ? 'Deactivate Account' : 'Activate Account'}
            </button>
          </div>
          <dl className="divide-y divide-[#F0EAEB] dark:divide-[#241F26] text-xs">
            {[
              ['Owner Name', biz.ownerName],
              ['Email', biz.ownerEmail],
              ['Phone', biz.ownerPhone],
              ['Address', biz.address],
              ['GSTIN', biz.gstin],
              ['Excise License', biz.exciseLicense],
            ].map(([k, v]) => (
              <div key={k} className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#75676C] dark:text-[#9A8D93]">{k}</dt>
                <dd className="font-medium text-right">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="bg-white dark:bg-[#171519] border border-[#EAE4E6] dark:border-[#262128] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold font-display">Active Modules ({biz.enabledModules.length})</h2>
            <button
              type="button"
              onClick={() => onNavigate('business-config', biz.id)}
              className="text-xs font-medium text-wine-700 dark:text-[#E88FA6] hover:underline"
            >
              Edit Modules
            </button>
          </div>
          <div className="divide-y divide-[#F0EAEB] dark:divide-[#241F26]">
            {biz.enabledModules.map((modKey) => {
              const def = MODULE_CATALOG.find((m) => m.key === modKey);
              if (!def) return null;
              return (
                <div key={modKey} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-medium">{def.name}</div>
                    <div className="text-[11px] text-[#75676C] dark:text-[#9A8D93]">{def.description}</div>
                  </div>
                  <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400 shrink-0">
                    Enabled
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
