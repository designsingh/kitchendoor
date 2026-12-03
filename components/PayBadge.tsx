interface PayBadgeProps {
  pay: string;
  tips?: string | null;
  tipPool?: string;
  compact?: boolean;
}

export function PayBadge({ pay, tips, tipPool, compact }: PayBadgeProps) {
  return (
    <div className={compact ? 'space-y-1' : 'space-y-1.5'}>
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className="font-mono text-base font-semibold tabular-nums text-ink">{pay}</span>
        {tips && (
          <span className="font-mono text-sm tabular-nums text-ink-soft">+ {tips}</span>
        )}
      </div>
      {tipPool && (
        <p className="font-mono text-xs leading-relaxed text-ink-muted">{tipPool}</p>
      )}
    </div>
  );
}
