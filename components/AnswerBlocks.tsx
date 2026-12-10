const fmtDate = (d: string) => {
  const [y, m, day] = d.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, day)).toLocaleDateString('en-CA', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' });
};

/** Answer-first summary shown at the top of a guide or pay page. Plain text a person (or an answer engine) can quote
 *  on its own. Keep it factual: every claim must be in the page below it or come from a linked official source. */
export function QuickAnswer({ children }: { children: React.ReactNode }) {
  return (
    <section aria-labelledby="quick-answer" className="mt-5 rounded-lg border border-line bg-surface p-4">
      <h2 id="quick-answer" className="text-sm font-bold uppercase tracking-wider text-door">Quick answer</h2>
      <div className="mt-2 space-y-2">{children}</div>
    </section>
  );
}

/** Visible "last updated" line. The same date goes into the page's JSON-LD dateModified. */
export function LastUpdated({ date, label = 'Last updated', className = 'mt-2 text-sm text-ink-muted' }: { date: string; label?: string; className?: string }) {
  return (
    <p className={className}>
      {label} <time dateTime={date}>{fmtDate(date)}</time>
    </p>
  );
}
