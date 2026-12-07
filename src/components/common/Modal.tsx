import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  children: React.ReactNode;
  footer?: React.ReactNode;
}

const sizeMap = {
  sm: 'max-w-md',
  md: 'max-w-xl',
  lg: 'max-w-3xl',
  xl: 'max-w-5xl',
};

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  subtitle,
  size = 'md',
  children,
  footer,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0C0B0E]/65 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`qb-animate-modal w-full ${sizeMap[size]} max-h-[92dvh] sm:max-h-[88vh] flex flex-col bg-white dark:bg-[#161519] border border-[#E2DFDA] dark:border-[#2C2833] rounded-t-xl sm:rounded-lg shadow-2xl overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 px-4 py-3.5 sm:px-6 sm:py-4 border-b border-[#ECE9E4] dark:border-[#26232B] shrink-0">
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-semibold text-[#18161A] dark:text-[#F4F2F0] font-display truncate">
              {title}
            </h3>
            {subtitle && (
              <p className="text-[11px] sm:text-xs text-[#665F68] dark:text-[#9E97A1] mt-0.5 truncate">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 -mr-1 rounded-md text-[#665F68] dark:text-[#9E97A1] hover:bg-[#F2F0EC] dark:hover:bg-[#25222B] hover:text-[#18161A] dark:hover:text-white transition-colors shrink-0"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto flex-1 min-h-0">{children}</div>

        {footer && (
          <div className="px-4 py-3 sm:px-6 sm:py-3.5 border-t border-[#ECE9E4] dark:border-[#26232B] bg-[#FAF9F7] dark:bg-[#121115] flex flex-wrap items-center justify-end gap-2.5 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  destructive?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  destructive = false,
}) => (
  <Modal
    open={open}
    onClose={onClose}
    title={title}
    size="sm"
    footer={
      <>
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-xs font-medium rounded-md border border-[#DFDCD6] dark:border-[#322E39] bg-white dark:bg-[#1B1920] text-[#353038] dark:text-[#DBD6DE] hover:bg-[#F2F0EC] dark:hover:bg-[#25222B] transition-colors whitespace-nowrap"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className={`px-4 py-2 text-xs font-semibold rounded-md text-white transition-colors whitespace-nowrap ${
            destructive
              ? 'bg-red-600 hover:bg-red-700'
              : 'bg-wine-700 hover:bg-wine-800 dark:bg-wine-600 dark:hover:bg-wine-500'
          }`}
        >
          {confirmLabel}
        </button>
      </>
    }
  >
    <p className="text-xs sm:text-sm text-[#4F4952] dark:text-[#C5BFC8] leading-relaxed">
      {message}
    </p>
  </Modal>
);
