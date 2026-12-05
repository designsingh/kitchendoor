'use client';

import { useId, useMemo, useState } from 'react';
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

  const index = useMemo(
    () => venues.map((v) => ({ v, hay: norm(`${v.name} ${v.location.neighbourhood ?? ''} ${v.location.city} ${v.location.postalCode ?? ''}`), name: norm(v.name) })),
    [venues]
  );

  const results = useMemo(() => {
    const n = norm(q);
    if (n.length < 2) return [];
    const words = n.split(' ');
    const compact = n.replace(/ /g, '');
    return index
      .filter(
        (x) =>
          x.hay.replace(/ /g, '').includes(compact) ||
          words.every((w) => x.hay.split(' ').some((h) => h.startsWith(w)))
      )
      .sort((a, b) => Number(b.name.startsWith(n)) - Number(a.name.startsWith(n)) || a.name.localeCompare(b.name))
      .slice(0, 8)
      .map((x) => x.v);
  }, [q, index]);

  const searching = norm(q).length >= 2;

  if (adding) {
    return (
      <form
        className="border border-ink bg-surface p-4 sm:p-5"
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
          className="mt-1 h-12 w-full border border-ink bg-surface px-3 text-base"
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
          className="mt-1 h-12 w-full border border-ink bg-surface px-3 text-base"
        />
        <datalist id={`${uid}-areas`}>
          {areas.map((a) => (
            <option key={a} value={a} />
          ))}
        </datalist>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="tap border-2 border-ink bg-door px-5 py-2 font-bold text-white hover:bg-door-hover"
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
        placeholder="Restaurant, bar or café name"
        autoComplete="off"
        aria-controls={`${uid}-res`}
        className="mt-2 h-14 w-full border-2 border-ink bg-surface px-4 text-lg placeholder:text-ink-muted"
      />
      <div id={`${uid}-res`} aria-live="polite">
        {searching && (
          <p className="sr-only">
            {results.length} {results.length === 1 ? 'match' : 'matches'}
          </p>
        )}
        {results.length > 0 && (
          <ul className="border-x-2 border-b-2 border-ink bg-surface">
            {results.map((v) => (
              <li key={v.id} className="border-t border-line">
                <button
                  type="button"
                  onClick={() => onPick({ id: v.id, name: v.name, area: areaOf(v), isNew: false })}
                  className="tap flex w-full flex-col items-start px-4 py-3 text-left hover:bg-door-soft sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                >
                  <span className="font-bold">{v.name}</span>
                  <span className="text-sm text-ink-muted">{areaOf(v)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {searching && results.length === 0 && (
          <p className="mt-2 text-sm">
            Nothing called that in our book yet (we only have {venues.length} places so far).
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
