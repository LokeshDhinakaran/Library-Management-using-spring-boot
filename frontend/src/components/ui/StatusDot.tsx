interface StatusDotProps {
  tone: 'available' | 'borrowed' | 'error' | 'neutral';
  label: string;
}

const DOT_COLORS: Record<StatusDotProps['tone'], string> = {
  available: 'var(--dot-available)',
  borrowed: 'var(--dot-borrowed)',
  error: 'var(--status-error)',
  neutral: 'var(--ink-muted)',
};

export function StatusDot({ tone, label }: StatusDotProps) {
  return (
    <span className="inline-flex items-center gap-2 text-xs font-medium tracking-wide uppercase">
      <span
        aria-hidden="true"
        className="inline-block h-[6px] w-[6px] rounded-full shrink-0"
        style={{ backgroundColor: DOT_COLORS[tone] }}
      />
      <span
        className="font-mono-code text-[11px]"
        style={{
          color:
            tone === 'error'
              ? 'var(--status-error)'
              : tone === 'borrowed'
              ? 'var(--dot-borrowed)'
              : tone === 'available'
              ? 'var(--dot-available)'
              : 'var(--ink-muted)',
        }}
      >
        {label}
      </span>
    </span>
  );
}
