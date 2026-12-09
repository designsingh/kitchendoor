'use client';

import { useCallback, useId, useMemo, useState } from 'react';
import { Venue } from '@/lib/types';
import { TicketVenue } from './ReviewTicket';

function areaOf(v: Venue): string {
  return [v.location.neighbourhood, v.location.city].filter(Boolean).join(', ');
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

type DirEntry = { id: string; name: string; area: string; hay: string; n: string };
type Hit = { id: string; name: string; area: string };

let dirPromise: Promise<DirEntry[]> | null = null;
/** The directory search index (about 14,000 places, ~360 KB gzipped) loads the first time someone focuses the search box. */
function loadDirectory(): Promise<DirEntry[]> {
  if (!dirPromise) {
    dirPromise = fetch('/data/ds/idx.json')
      .then((r) => (r.ok ? r.json() : { v: [] }))
      .then((d: { v: [string, string, string, string, number][] }) =>
        d.v.map(([id, name, street, fsa]) => ({ id, name, area: [street, fsa].filter(Boolean).join(', '), n: norm(name), hay: norm(`${name} ${street} ${fsa}`) }))
      )
      .catch(() => {
        dirPromise = null;
        return [];
      });
  }
  return dirPromise;
}

export function VenuePicker({
  venues,
  areas,
  onPick,
}: {
  venues: Venue[];
  areas: string[];
  onPick: (v: TicketVenue) => void;
}) {
  const uid = useId();
  const [q, setQ] = useState('');
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newArea, setNewArea] = useState('');

  const [dir, setDir] = useState<DirEntry[]>([]);
  const wake = useCallback(() => {
    loadDirectory().then(setDir);
  }, []);

  const index = useMemo(
    () => venues.map((v) => ({ v, hay: norm(`${v.name} ${v.location.neighbourhood ?? ''} ${v.location.city} ${v.location.postalCode ?? ''}`), name: norm(v.name) })),
    [venues]
  );

  const results: Hit[] = useMemo(() => {
    const n = norm(q);
    if (n.length < 2) return [];
    const words = n.split(' ');
    const compact = n.replace(/ /g, '');
    const match = (hay: string) => hay.replace(/ /g, '').includes(compact) || words.every((w) => hay.split(' ').some((h) => h.startsWith(w)));
    const local = index.filter((x) => match(x.hay)).map((x) => ({ id: x.v.id, name: x.v.name, area: areaOf(x.v), n: x.name }));
    const seen = new Set(local.map((x) => x.id));
    const far = dir.filter((x) => !seen.has(x.id) && match(x.hay)).map((x) => ({ id: x.id, name: x.name, area: x.area, n: x.n }));
    return [...local, ...far]
      .sort((a, b) => Number(b.n.startsWith(n)) - Number(a.n.startsWith(n)) || a.n.localeCompare(b.n))
      .slice(0, 8)
      .map(({ id, name, area }) => ({ id, name, area }));
  }, [q, index, dir]);

  const searching = norm(q).length >= 2;

  if (adding) {
    return (
      <form
        className="rounded-lg border border-line bg-surface p-4 sm:p-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (!newName.trim() || !newArea.trim()) return;
          onPick({ id: null, name: newName.trim(), area: newArea.trim(), isNew: true });
        }}
      >
        <p className="font-bold">Add a place we don&apos;t have</p>
        <p className="mt-1 text-sm text-ink-muted">
          Just the name and where it is. We check it exists before it goes up. Your review goes
          with it.
        </p>
        <label htmlFor={`${uid}-nn`} className="mt-4 block text-sm font-bold">
          Place name <span className="text-door">*</span>
        </label>
        <input
          id={`${uid}-nn`}
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          required
          maxLength={80}
          autoComplete="off"
          className="mt-1 h-12 w-full rounded-md border border-line-strong bg-surface px-3 text-base"
        />
        <label htmlFor={`${uid}-na`} className="mt-3 block text-sm font-bold">
          Neighbourhood or city <span className="text-door">*</span>
        </label>
        <input
          id={`${uid}-na`}
          value={newArea}
          onChange={(e) => setNewArea(e.target.value)}
          required
          maxLength={60}
          list={`${uid}-areas`}
          autoComplete="off"
          placeholder="e.g. Kensington, Mississauga"
          className="mt-1 h-12 w-full rounded-md border border-line-strong bg-surface px-3 text-base"
        />
        <datalist id={`${uid}-areas`}>
          {areas.map((a) => (
            <option key={a} value={a} />
          ))}
        </datalist>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="tap rounded-md border border-door bg-door px-5 py-2 font-bold text-white hover:bg-door-hover"
          >
            Start the ticket
          </button>
          <button
            type="button"
            onClick={() => setAdding(false)}
            className="tap px-2 underline underline-offset-4 hover:text-door"
          >
            Back to search
          </button>
        </div>
      </form>
    );
  }

  return (
    <div role="search" aria-label="Find the restaurant you worked at">
      <label htmlFor={`${uid}-q`} className="block text-base font-bold">
        Where did you work?
      </label>
      <input
        id={`${uid}-q`}
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onFocus={wake}
        placeholder="Restaurant, bar or café name"
        autoComplete="off"
        aria-controls={`${uid}-res`}
        className="mt-2 h-14 w-full rounded-lg border border-line-strong bg-surface px-4 text-lg placeholder:text-ink-muted"
      />
      <div id={`${uid}-res`} aria-live="polite">
        {searching && (
          <p className="sr-only">
            {results.length} {results.length === 1 ? 'match' : 'matches'}
          </p>
        )}
        {results.length > 0 && (
          <ul className="rounded-b-lg border-x border-b border-line bg-surface">
            {results.map((v) => (
              <li key={v.id} className="border-t border-line">
                <button
                  type="button"
                  onClick={() => onPick({ id: v.id, name: v.name, area: v.area, isNew: false })}
                  className="tap flex w-full flex-col items-start px-4 py-3 text-left hover:bg-door-soft sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                >
                  <span className="font-bold">{v.name}</span>
                  <span className="text-sm text-ink-muted">{v.area}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {searching && results.length === 0 && (
          <p className="mt-2 text-sm">
            86&apos;d. Nothing called that in our book. Try fewer words, or add it below.
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={() => {
          setNewName(q.trim());
          setAdding(true);
        }}
        className="tap mt-2 -ml-1 px-1 text-left font-bold underline underline-offset-4 hover:text-door"
      >
        {searching ? `Not there? Add "${q.trim()}" →` : "Place isn't listed? Add it →"}
      </button>
    </div>
  );
}
