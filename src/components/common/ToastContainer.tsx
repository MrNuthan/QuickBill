import React from 'react';
import { CheckCircle2, AlertCircle, Info, X, Inbox } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="qb-animate-toast pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-lg bg-[#141216] dark:bg-[#211E26] text-white border border-white/[0.1] shadow-2xl text-sm"
        >
          {toast.type === 'success' && (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          )}
          {toast.type === 'error' && (
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          )}
          {toast.type === 'info' && (
            <Info className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
          )}
          <span className="flex-1 text-xs leading-relaxed text-[#F4F2F0]">{toast.message}</span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="text-white/50 hover:text-white transition-colors"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};

export const EmptyState: React.FC<{
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ title, description, actionLabel, onAction }) => (
  <div className="qb-surface flex flex-col items-center justify-center text-center py-12 px-6">
    <div className="w-10 h-10 rounded-lg bg-[#F5F4F2] dark:bg-[#221F27] border border-[#E6E3DE] dark:border-[#2E2A35] text-[#6E6770] dark:text-[#A49EA7] flex items-center justify-center mb-3">
      <Inbox className="w-4 h-4" />
    </div>
    <h4 className="text-sm font-semibold text-[#18161A] dark:text-[#F4F2F0] font-display">
      {title}
    </h4>
    <p className="text-xs text-[#665F68] dark:text-[#9E97A1] mt-1 max-w-sm leading-relaxed">
      {description}
    </p>
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="mt-4 px-4 py-2 text-xs font-semibold rounded-md bg-wine-700 hover:bg-wine-800 dark:bg-wine-600 dark:hover:bg-wine-500 text-white transition-colors"
      >
        {actionLabel}
      </button>
    )}
  </div>
);
