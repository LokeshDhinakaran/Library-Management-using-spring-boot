import type { ReactNode } from 'react';

interface TagChipProps {
  children: ReactNode;
  onRemove?: () => void;
  active?: boolean;
  onClick?: () => void;
}

export function TagChip({ children, onRemove, active, onClick }: TagChipProps) {
  const baseStyle = {
    border: active ? '1px solid var(--accent-forest)' : '1px solid var(--border-hairline)',
    backgroundColor: active ? 'var(--accent-forest-tint)' : 'var(--bg-surface)',
    color: active ? 'var(--accent-forest)' : 'var(--ink-secondary)',
    borderRadius: '2px',
  };

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        style={baseStyle}
        className="inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-medium cursor-pointer transition-colors hover:border-[var(--border-strong)]"
      >
        {children}
      </button>
    );
  }

  return (
    <span
      style={baseStyle}
      className="inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-medium"
    >
      <span>{children}</span>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label="Remove tag"
          className="text-[var(--ink-muted)] hover:text-[var(--status-error)] cursor-pointer leading-none ml-0.5"
        >
          ×
        </button>
      )}
    </span>
  );
}
