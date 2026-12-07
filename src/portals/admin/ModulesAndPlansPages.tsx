import React, { useEffect, useState } from 'react';
import { Check, ExternalLink, RotateCcw, Save } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DEFAULT_MODULES_BY_TYPE, MODULE_CATALOG, SUBSCRIPTION_PLANS } from '../../data/seedData';
import { ModuleKey, SubscriptionPlanId } from '../../types';
import { formatINR, formatIndianDate } from '../../utils/format';
import {
  PageHeader,
  SegmentedControl,
  StatusIndicator,
  Surface,
  SurfaceHeader,
} from '../../components/common/DesignSystem';

interface BusinessConfigProps {
  initialBusinessId?: string;
}

export const BusinessConfigPage: React.FC<BusinessConfigProps> = ({ initialBusinessId }) => {
  const { businesses, updateBusinessModules, setActiveBusinessId, setPortal } = useApp();
  const [selectedBizId, setSelectedBizId] = useState<string>(
    initialBusinessId || businesses[0]?.id || ''
  );

  useEffect(() => {
    if (initialBusinessId) setSelectedBizId(initialBusinessId);
  }, [initialBusinessId]);

  const biz = businesses.find((b) => b.id === selectedBizId) || businesses[0];
  const [draftModules, setDraftModules] = useState<ModuleKey[]>(biz?.enabledModules || []);

  useEffect(() => {
    if (biz) setDraftModules(biz.enabledModules);
  }, [biz?.id, biz?.enabledModules]);

  if (!biz) return null;

  const toggleModule = (key: ModuleKey) => {
    if (key === 'billing') return;
    setDraftModules((prev) =>
      prev.includes(key) ? prev.filter((m) => m !== key) : [...prev, key]
    );
  };

  const applyPreset = () => {
    setDraftModules([...DEFAULT_MODULES_BY_TYPE[biz.type]]);
  };

  const handleSave = () => {
    updateBusinessModules(biz.id, draftModules);
  };

  const launchOwnerPortal = () => {
    updateBusinessModules(biz.id, draftModules);
    setActiveBusinessId(biz.id);
    setPortal('owner');
  };

  const groups: { title: string; subtitle: string; items: typeof MODULE_CATALOG }[] = [
    {
      title: 'Core Business Modules',
      subtitle: 'Common billing, stock, purchasing, staff, and analytics capabilities',
      items: MODULE_CATALOG.filter((m) => m.category === 'core'),
    },
    {
      title: 'Bar & Pub Modules',
      subtitle: 'Table service, peg pours (30/60/90ml), kitchen KOT, and F&B operations',
      items: MODULE_CATALOG.filter((m) => m.category === 'bar'),
    },
    {
      title: 'Liquor Shop Modules',
      subtitle: 'High-speed bottle counter, EAN barcode scanning, brand tracking, and credit khata',
      items: MODULE_CATALOG.filter((m) => m.category === 'liquor_shop'),
    },
  ];

  const hasChanges =
    draftModules.length !== biz.enabledModules.length ||
    draftModules.some((m) => !biz.enabledModules.includes(m));

  return (
    <div className="space-y-5 min-w-0">
      <PageHeader
        title="Business Module Configuration"
        description="Enable or disable modules per customer. Changes sync immediately to Owner BI and Billing Staff POS portals."
        actions={
          <>
            <button
              type="button"
              onClick={applyPreset}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[36px] text-xs font-medium rounded-md border border-[#DFDCD6] dark:border-[#2E2A35] bg-white dark:bg-[#161519] hover:bg-[#EFECE8] dark:hover:bg-[#232028] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {biz.type === 'bar' ? 'Bar' : 'Liquor'} Preset
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[36px] text-xs font-semibold rounded-md bg-wine-700 hover:bg-wine-800 dark:bg-wine-600 dark:hover:bg-wine-500 text-white transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              {hasChanges ? 'Save Config' : 'Saved'}
            </button>
            <button
              type="button"
              onClick={launchOwnerPortal}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[36px] text-xs font-semibold rounded-md bg-[#141216] dark:bg-white text-white dark:text-[#141216] hover:opacity-90 transition-opacity"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Preview Owner
            </button>
          </>
        }
      />

      {/* Business Selector Strip */}
      <Surface className="p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <label className="text-xs font-semibold text-[#18161A] dark:text-[#F4F2F0] whitespace-nowrap">
            Customer Business
          </label>
          <select
            value={biz.id}
            onChange={(e) => setSelectedBizId(e.target.value)}
            className="qb-input w-full sm:w-auto sm:min-w-[280px] max-w-full px-3 py-2 text-xs font-medium"
          >
            {businesses.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name} ({b.type === 'bar' ? 'Bar / Pub' : 'Liquor Shop'})
              </option>
            ))}
          </select>
        </div>
        <div className="text-xs text-[#665F68] dark:text-[#9E97A1] flex items-center gap-2 shrink-0">
          <span className="font-semibold text-[#18161A] dark:text-white">
            {biz.type === 'bar' ? 'Bar / Pub (CL-9)' : 'Liquor Shop (CL-2)'}
          </span>
          <span>·</span>
          <span className="font-mono tabular-nums">
            <strong className="text-wine-700 dark:text-[#F09BB2]">{draftModules.length}</strong>/
            {MODULE_CATALOG.length} active
          </span>
        </div>
      </Surface>

      {/* Module Groups */}
      <div className="space-y-5">
        {groups.map((grp) => (
          <Surface key={grp.title} className="overflow-hidden">
            <SurfaceHeader title={grp.title} subtitle={grp.subtitle} />

            <div className="divide-y divide-[#F0EDE8] dark:divide-[#242129]">
              {grp.items.map((mod) => {
                const enabled = draftModules.includes(mod.key);
                const locked = mod.key === 'billing';
                const recommended = mod.recommendedFor.includes(biz.type);
                return (
                  <div
                    key={mod.key}
                    className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-[#FAF8F6] dark:hover:bg-[#1C1A21] transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-[#1C1719] dark:text-[#F4EFF1]">
                          {mod.name}
                        </span>
                        <span className="text-[11px] text-[#7B6D73] dark:text-[#95888E]">
                          · {recommended ? 'Recommended for this business type' : 'Optional cross-category add-on'}
                        </span>
                        {locked && (
                          <span className="text-[11px] font-medium text-wine-700 dark:text-[#E88FA6]">
                            · Mandatory Core
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#6B5E63] dark:text-[#A3969B] mt-0.5">
                        {mod.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={enabled}
                      disabled={locked}
                      onClick={() => toggleModule(mod.key)}
                      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                        enabled
                          ? 'bg-wine-700 dark:bg-wine-500'
                          : 'bg-[#D6CDD0] dark:bg-[#352E37]'
                      } ${locked ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          enabled ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          </Surface>
        ))}
      </div>
    </div>
  );
};

export const ModuleManagementPage: React.FC<{ onConfigure: (bizId: string) => void }> = ({
  onConfigure,
}) => {
  const { businesses } = useApp();
  const [filter, setFilter] = useState<'all' | 'core' | 'bar' | 'liquor_shop'>('all');

  const filtered = MODULE_CATALOG.filter((m) => filter === 'all' || m.category === filter);

  return (
    <div className="space-y-5 min-w-0">
      <PageHeader
        title="Module Management"
        description="Platform-wide module catalogue, add-on pricing, and active adoption across registered businesses."
        actions={
          <SegmentedControl
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: 'All Modules' },
              { value: 'core', label: 'Core' },
              { value: 'bar', label: 'Bar / Pub' },
              { value: 'liquor_shop', label: 'Liquor Shop' },
            ]}
          />
        }
      />

      <Surface className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#ECE9E4] dark:border-[#26232B] bg-[#FAF9F7] dark:bg-[#131216] text-[11px] font-semibold text-[#665F68] dark:text-[#9E97A1]">
                <th className="py-3 px-4">Module</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4 text-right">Add-on Pricing</th>
                <th className="py-3 px-4 text-right">Active Adoption</th>
                <th className="py-3 px-4">Enabled On</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EAEB] dark:divide-[#241F26] text-xs">
              {filtered.map((mod) => {
                const adopters = businesses.filter((b) => b.enabledModules.includes(mod.key));
                return (
                  <tr key={mod.key} className="hover:bg-[#FAF6F7] dark:hover:bg-[#1C181F]">
                    <td className="py-3 px-4">
                      <div className="font-semibold">{mod.name}</div>
                      <div className="text-[11px] text-[#75676C] dark:text-[#9A8D93] mt-0.5 max-w-md">
                        {mod.description}
                      </div>
                    </td>
                    <td className="py-3 px-4 capitalize text-[#55484D] dark:text-[#C5B9BE]">
                      {mod.category.replace('_', ' ')}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">
                      {mod.monthlyAddonPrice === 0 ? 'Included' : `${formatINR(mod.monthlyAddonPrice)}/mo`}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-medium">
                      {adopters.length} / {businesses.length}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap gap-x-2 gap-y-1 text-[11px]">
                        {adopters.length === 0 ? (
                          <span className="text-[#8E8085]">None</span>
                        ) : (
                          adopters.map((b, i) => (
                            <React.Fragment key={b.id}>
                              <button
                                type="button"
                                onClick={() => onConfigure(b.id)}
                                className="text-wine-700 dark:text-[#E88FA6] hover:underline"
                              >
                                {b.name}
                              </button>
                              {i < adopters.length - 1 && <span className="text-[#AAA]">·</span>}
                            </React.Fragment>
                          ))
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Surface>
    </div>
  );
};

export const SubscriptionsPage: React.FC = () => {
  const { businesses, updateBusiness, notify } = useApp();

  const changePlan = (bizId: string, planId: SubscriptionPlanId) => {
    const plan = SUBSCRIPTION_PLANS.find((p) => p.id === planId);
    if (!plan) return;
    updateBusiness(bizId, { planId, monthlyFee: plan.monthlyPrice });
    notify(`Subscription updated to ${plan.name} (${formatINR(plan.monthlyPrice)}/mo).`);
  };

  return (
    <div className="space-y-5 min-w-0">
      <PageHeader
        title="Subscription Management"
        description="Commercial QuickBill SaaS plans, limits, and active subscriber billing schedules."
      />

      {/* Pricing Plans (Featured Pro plan in deep charcoal for focal hierarchy) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
        {SUBSCRIPTION_PLANS.map((plan) => {
          const count = businesses.filter((b) => b.planId === plan.id).length;
          const featured = plan.id === 'pro';
          return (
            <div
              key={plan.id}
              className={`rounded-lg p-5 flex flex-col justify-between border transition-colors ${
                featured
                  ? 'bg-[#141216] text-[#F4F2F0] border-[#2C2833] shadow-lg'
                  : 'qb-surface text-[#18161A] dark:text-[#F4F2F0]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-bold font-display">{plan.name}</h2>
                  <span
                    className={`text-xs font-mono tabular-nums font-semibold ${
                      featured ? 'text-[#F09BB2]' : 'text-wine-700 dark:text-[#E88FA6]'
                    }`}
                  >
                    {count} active
                  </span>
                </div>
                <p
                  className={`text-xs mt-1 ${
                    featured ? 'text-[#A49EA7]' : 'text-[#665F68] dark:text-[#9E97A1]'
                  }`}
                >
                  {plan.audience}
                </p>

                <div
                  className={`mt-4 pb-4 border-b ${
                    featured
                      ? 'border-white/[0.1]'
                      : 'border-[#ECE9E4] dark:border-[#26232B]'
                  }`}
                >
                  <span className="text-2xl font-bold font-mono tabular-nums">
                    {formatINR(plan.monthlyPrice)}
                  </span>
                  <span
                    className={`text-xs ${
                      featured ? 'text-[#968F9A]' : 'text-[#6E6770] dark:text-[#98919B]'
                    }`}
                  >
                    {' '}
                    / month
                  </span>
                  <div
                    className={`text-[11px] mt-0.5 font-mono ${
                      featured ? 'text-[#968F9A]' : 'text-[#6E6770] dark:text-[#98919B]'
                    }`}
                  >
                    Annual: {formatINR(plan.annualPrice)} (2 months saved)
                  </div>
                </div>

                <ul
                  className={`mt-4 space-y-2 text-xs ${
                    featured ? 'text-[#DFDAE2]' : 'text-[#3A353D] dark:text-[#D5CFD8]'
                  }`}
                >
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check
                        className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                          featured ? 'text-[#F09BB2]' : 'text-wine-700 dark:text-[#E88FA6]'
                        }`}
                      />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div
                className={`mt-5 pt-3 border-t text-[11px] ${
                  featured
                    ? 'border-white/[0.1] text-[#968F9A]'
                    : 'border-[#ECE9E4] dark:border-[#26232B] text-[#6E6770] dark:text-[#98919B]'
                }`}
              >
                SLA: {plan.supportSla}
              </div>
            </div>
          );
        })}
      </div>

      {/* Subscriber Billing Table */}
      <Surface className="overflow-hidden">
        <SurfaceHeader title="Customer Subscriptions" />
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#ECE9E4] dark:border-[#26232B] bg-[#FAF9F7] dark:bg-[#131216] text-[11px] font-semibold text-[#665F68] dark:text-[#9E97A1]">
                <th className="py-3 px-4">Business</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Current Plan</th>
                <th className="py-3 px-4 text-right">Monthly Fee</th>
                <th className="py-3 px-4">Next Renewal</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EDE8] dark:divide-[#242129] text-xs">
              {businesses.map((biz) => (
                <tr key={biz.id} className="hover:bg-[#FAF8F6] dark:hover:bg-[#1C1A21]">
                  <td className="py-3 px-4">
                    <div className="font-semibold text-[#18161A] dark:text-white">{biz.name}</div>
                    <div className="text-[11px] text-[#6E6770] dark:text-[#98919B]">
                      {biz.ownerEmail}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    {biz.type === 'bar' ? 'Bar / Pub' : 'Liquor Shop'}
                  </td>
                  <td className="py-3 px-4">
                    <select
                      value={biz.planId}
                      onChange={(e) => changePlan(biz.id, e.target.value as SubscriptionPlanId)}
                      className="qb-input px-2.5 py-1.5 text-xs"
                    >
                      {SUBSCRIPTION_PLANS.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold">
                    {formatINR(biz.monthlyFee)}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums">
                    {formatIndianDate(biz.renewalDate)}
                  </td>
                  <td className="py-3 px-4">
                    <StatusIndicator
                      label={biz.status === 'active' ? 'Active' : 'Paused'}
                      tone={biz.status === 'active' ? 'success' : 'warning'}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Surface>
    </div>
  );
};
