import React from 'react';
import { Search } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  description?: string;
  eyebrow?: string;
  actions?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  eyebrow,
  actions,
}) => (
  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
    <div className="min-w-0">
      {eyebrow && (
        <div className="text-[11px] font-medium text-[#6C666F] dark:text-[#9E97A1] mb-1 truncate">
          {eyebrow}
        </div>
      )}
      <h1 className="qb-page-title text-[#18161A] dark:text-[#F4F2F0] truncate">
        {title}
      </h1>
      {description && (
        <p className="text-xs sm:text-[13px] text-[#5E5860] dark:text-[#A49EA7] mt-1 leading-relaxed max-w-2xl">
          {description}
        </p>
      )}
    </div>
    {actions && (
      <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>
    )}
  </div>
);

export interface MetricItem {
  label: string;
  value: string;
  meta?: string;
  delta?: string;
  tone?: 'default' | 'brand' | 'positive' | 'warning' | 'danger';
  action?: { label: string; onClick: () => void };
}

interface MetricLedgerProps {
  items: MetricItem[];
  className?: string;
}

/**
 * Architectural horizontal KPI ledger band:
 * Replaces repetitive floating KPI card clones with a single crisp sheet
 * divided by hairline borders. Automatically 2-column on mobile, horizontal 3/4-column on tablet+.
 */
export const MetricLedger: React.FC<MetricLedgerProps> = ({ items, className = '' }) => {
  const colsClass =
    items.length === 3
      ? 'grid-cols-2 sm:grid-cols-3'
      : items.length === 2
      ? 'grid-cols-2'
      : 'grid-cols-2 md:grid-cols-4';

  const toneValueClass: Record<NonNullable<MetricItem['tone']>, string> = {
    default: 'text-[#18161A] dark:text-[#F4F2F0]',
    brand: 'text-wine-700 dark:text-[#F09BB2]',
    positive: 'text-emerald-700 dark:text-emerald-400',
    warning: 'text-amber-700 dark:text-amber-400',
    danger: 'text-red-600 dark:text-red-400',
  };

  return (
    <div
      className={`qb-surface overflow-hidden grid ${colsClass} divide-x divide-y md:divide-y-0 divide-[#ECE9E4] dark:divide-[#26232B] ${className}`}
    >
      {items.map((item) => (
        <div
          key={item.label}
          className="p-3.5 sm:p-4 lg:p-5 flex flex-col justify-between min-w-0 bg-white dark:bg-[#161519]"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] sm:text-xs font-medium text-[#5E5860] dark:text-[#A49EA7] leading-snug truncate">
              {item.label}
            </span>
            {item.delta && (
              <span className="text-[11px] font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                {item.delta}
              </span>
            )}
          </div>
          <div
            className={`qb-kpi-value mt-2 truncate ${
              toneValueClass[item.tone || 'default']
            }`}
          >
            {item.value}
          </div>
          <div className="text-[11px] text-[#6E6770] dark:text-[#98919B] mt-1.5 truncate">
            {item.action ? (
              <button
                type="button"
                onClick={item.action.onClick}
                className="text-wine-700 dark:text-[#E88FA6] hover:underline font-medium"
              >
                {item.action.label}
              </button>
            ) : (
              item.meta || '\u00A0'
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

interface SurfaceProps {
  children: React.ReactNode;
  className?: string;
}

export const Surface: React.FC<SurfaceProps> = ({ children, className = '' }) => (
  <div className={`qb-surface min-w-0 ${className}`}>{children}</div>
);

interface SurfaceHeaderProps {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  className?: string;
}

export const SurfaceHeader: React.FC<SurfaceHeaderProps> = ({
  title,
  subtitle,
  right,
  className = '',
}) => (
  <div
    className={`px-4 sm:px-5 py-3.5 border-b border-[#ECE9E4] dark:border-[#26232B] flex flex-wrap items-center justify-between gap-2.5 ${className}`}
  >
    <div className="min-w-0">
      <h2 className="qb-section-title text-[#18161A] dark:text-[#F4F2F0] truncate">
        {title}
      </h2>
      {subtitle && (
        <p className="text-[11px] sm:text-xs text-[#665F68] dark:text-[#9C95A0] mt-0.5 truncate">
          {subtitle}
        </p>
      )}
    </div>
    {right && <div className="flex items-center gap-2 shrink-0">{right}</div>}
  </div>
);

interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  count?: number;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: 'sm' | 'md';
  className?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  size = 'sm',
  className = '',
}: SegmentedControlProps<T>) {
  return (
    <div
      role="tablist"
      className={`inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-[#ECEAE6] dark:bg-[#221F27] border border-[#E2DFDA] dark:border-[#2D2934] overflow-x-auto max-w-full ${className}`}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={`${
              size === 'sm' ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
            } font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              active
                ? 'bg-white dark:bg-[#141216] text-[#18161A] dark:text-[#F4F2F0] shadow-[0_1px_2px_rgba(20,18,22,0.08)] font-semibold'
                : 'text-[#5E5860] dark:text-[#A49EA7] hover:text-[#18161A] dark:hover:text-white'
            }`}
          >
            <span>{opt.label}</span>
            {typeof opt.count === 'number' && (
              <span className="ml-1 font-mono text-[10px] opacity-70 tabular-nums">
                {opt.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

interface StatusIndicatorProps {
  label: string;
  tone: 'success' | 'warning' | 'danger' | 'info' | 'brand' | 'neutral';
}

const STATUS_TONE_STYLES: Record<
  StatusIndicatorProps['tone'],
  { text: string; swatch: string }
> = {
  success: {
    text: 'text-emerald-700 dark:text-emerald-400',
    swatch: 'bg-emerald-600 dark:bg-emerald-400',
  },
  warning: {
    text: 'text-amber-700 dark:text-amber-400',
    swatch: 'bg-amber-600 dark:bg-amber-400',
  },
  danger: {
    text: 'text-red-600 dark:text-red-400',
    swatch: 'bg-red-600 dark:bg-red-400',
  },
  info: {
    text: 'text-indigo-700 dark:text-indigo-300',
    swatch: 'bg-indigo-600 dark:bg-indigo-400',
  },
  brand: {
    text: 'text-wine-700 dark:text-[#F09BB2]',
    swatch: 'bg-wine-700 dark:bg-[#E88FA6]',
  },
  neutral: {
    text: 'text-[#5E5860] dark:text-[#A49EA7]',
    swatch: 'bg-[#8A838C] dark:bg-[#7A747E]',
  },
};

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({ label, tone }) => {
  const st = STATUS_TONE_STYLES[tone];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${st.text}`}>
      <span className={`w-1.5 h-1.5 rounded-[2px] shrink-0 ${st.swatch}`} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
};

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export const SearchInput: React.FC<SearchInputProps> = ({
  value,
  onChange,
  placeholder = 'Search...',
  className = '',
}) => (
  <div className={`relative min-w-0 ${className}`}>
    <Search className="w-3.5 h-3.5 text-[#7A737C] dark:text-[#8F8892] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="qb-input w-full pl-8 pr-3 py-2 text-xs min-h-[38px]"
    />
  </div>
);

export const SkeletonBlock: React.FC<{ className?: string }> = ({ className = 'h-4 w-full' }) => (
  <div
    aria-hidden="true"
    className={`rounded bg-[#EAE7E2] dark:bg-[#242129] animate-pulse ${className}`}
  />
);
