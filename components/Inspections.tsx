import { DsInspection, DsRecord, DS_DATASET_URL, DS_HOW_URL, DS_LICENCE_URL, fmtDate } from '@/lib/directory';

const STATUS: Record<string, { label: string; cls: string }> = {
  Pass: { label: 'Pass', cls: 'bg-success-soft text-success' },
  'Conditional Pass': { label: 'Conditional pass', cls: 'bg-warning-soft text-warning' },
  Closed: { label: 'Closed notice', cls: 'bg-danger-soft text-danger' },
  'Temporarily Not Operating': { label: 'Temporarily not operating', cls: 'bg-surface-2 text-ink' },
};
const SEV: Record<string, string> = { C: 'crucial', S: 'significant', M: 'minor' };

function Row({ i }: { i: DsInspection }) {
  const st = STATUS[i.s] ?? { label: i.s, cls: 'bg-surface-2 text-ink' };
  return (
    <li className="rounded-md border border-line bg-surface p-3">
      <p className="flex flex-wrap items-center gap-2">
        <time className="font-bold" dateTime={i.d}>{fmtDate(i.d)}</time>
        <span className={`px-2 py-0.5 text-xs font-bold ${st.cls}`}>{st.label}</span>
        {i.o && <span className="text-xs text-ink-muted">Outcome on record: {i.o}</span>}
      </p>
      {i.i?.length ? (
        <ul className="mt-2 space-y-1 text-sm">
          {i.i.map(([t, v], k) => (
            <li key={k}>
              {t} {v && <span className="whitespace-nowrap text-xs text-ink-muted">({SEV[v]})</span>}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-ink-muted">No infractions listed for this visit.</p>
      )}
    </li>
  );
}

/** DineSafe history, factual only. Mirrors functions/_place.ts so static and directory pages read the same. */
export function Inspections({ rec }: { rec: DsRecord }) {
  const n = rec.i.length;
  const rest = rec.i.slice(3);
  return (
    <section className="mt-8" aria-labelledby="insp-h">
      <h2 id="insp-h" className="font-display text-2xl sm:text-3xl">Health inspections (DineSafe)</h2>
      <p className="mt-1 text-sm text-ink-muted">
        {n} {n === 1 ? 'inspection' : 'inspections'} on the City of Toronto record since {fmtDate(rec.i.at(-1)!.d)}, newest first. Straight from the City, not our opinion. Most places pick up a minor infraction here and there.
      </p>
      <ol className="mt-3 space-y-2">
        {rec.i.slice(0, 3).map((i) => <Row key={i.d} i={i} />)}
      </ol>
      {rest.length > 0 && (
        <details className="mt-2">
          <summary className="tap cursor-pointer font-bold underline underline-offset-4">
            Show {rest.length} older {rest.length === 1 ? 'inspection' : 'inspections'}
          </summary>
          <ol className="mt-2 space-y-2">{rest.map((i) => <Row key={i.d} i={i} />)}</ol>
        </details>
      )}
      <p className="mt-3 text-xs text-ink-muted">
        Inspection data: <a href={DS_DATASET_URL} rel="noopener">City of Toronto DineSafe</a> (Toronto Public Health). Contains information licensed under the{' '}
        <a href={DS_LICENCE_URL} rel="noopener">Open Government Licence – Toronto</a>. 86list is not affiliated with or endorsed by the City of Toronto.{' '}
        <a href={DS_HOW_URL} rel="noopener">How DineSafe inspections work</a>.
      </p>
    </section>
  );
}
