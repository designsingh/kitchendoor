interface PayBadgeProps {
  pay: string;
  note?: string | null;
  compact?: boolean;
}

export function PayBadge({ pay, note, compact }: PayBadgeProps) {
  const disclosed = pay !== 'Pay not disclosed';
  return (
    <div className={compact ? 'space-y-1' : 'space-y-1.5'}>
      <span
        className={`font-mono text-base font-semibold tabular-nums ${
          disclosed ? 'text-ink' : 'text-ink-muted'
        }`}
      >
        {pay}
      </span>
      {note && <p className="font-mono text-xs leading-relaxed text-ink-muted">{note}</p>}
    </div>
  );
}
