import { useEffect } from 'react';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  isSubmitting?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = 'Confirm Delete',
  isSubmitting = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, isSubmitting, onCancel]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(28, 27, 24, 0.35)' }}
      onClick={() => !isSubmitting && onCancel()}
    >
      <div
        className="w-full max-w-md p-6"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-strong)',
          borderRadius: '2px',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <p className="font-mono-code text-[11px] uppercase tracking-wider text-[var(--status-error)]">
          Destructive Action
        </p>
        <h2 className="mt-1.5 text-xl font-medium text-[var(--ink-primary)]">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">{description}</p>

        <div className="mt-6 pt-4 border-t border-[var(--border-hairline)] flex items-center justify-end gap-2.5">
          <button
            type="button"
            className="btn-outline"
            disabled={isSubmitting}
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn-danger-outline"
            disabled={isSubmitting}
            onClick={onConfirm}
          >
            {isSubmitting ? 'Deleting…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
