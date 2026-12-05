'use client';

import { useEffect, useState } from 'react';
import { ReviewTicket } from '@/components/ReviewTicket';
import { Doodle } from '@/components/Doodle';

type Place = { id: string; name: string; area: string };

/** Mobile bottom bar: shows until the ticket itself is on screen, then gets out of the way. */
function StickyBar({ name, onClick }: { name: string; onClick: () => void }) {
  const [hide, setHide] = useState(false);
  useEffect(() => {
    // hide while the prompt card or the ticket itself is on screen: one call to action at a time
    const els = ['ticket', 'ticket-prompt'].map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    if (!els.length || typeof IntersectionObserver === 'undefined') return;
    const seen = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
      setHide(seen.size > 0);
    }, { threshold: 0.15 });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);
  if (hide) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-ink bg-[#FFE45C] px-3 py-2 sm:hidden">
      <button
        type="button"
        onClick={onClick}
        className="tap flex w-full items-center justify-between gap-3 text-left font-bold text-ink"
      >
        <span className="text-sm leading-tight">Worked at {name}? Leave a ticket · 1 min, anonymous</span>
        <span aria-hidden className="text-xl">↑</span>
      </button>
    </div>
  );
}

/**
 * "Worked here?" prompt. Tapping it opens the review ticket right here on the page (no navigation, venue
 * already filled in), so a visitor who landed from Google is one tap from the first question.
 * With `inline` false the ticket already exists further down the page and we just jump to it.
 */
export function TicketPrompt({ place, inline = true, from }: { place: Place; inline?: boolean; from: 'job' | 'venue' }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (open) document.getElementById('ticket')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [open]);

  function start() {
    if (inline) setOpen(true);
    else document.getElementById('ticket')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function toPrompt() {
    document.getElementById('ticket-prompt')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <>
      <aside
        id="ticket-prompt"
        aria-label="Leave a ticket"
        className="relative border-2 border-ink bg-[#FFE45C] p-4 sm:p-5"
        data-from={from}
      >
        <p className="font-hand text-2xl leading-none text-ink">worked here?</p>
        <h2 className="mt-1 font-display text-2xl leading-tight sm:text-3xl">
          Leave a ticket about {place.name}
        </h2>
        <p className="mt-1 text-sm">1 minute · anonymous · no sign-up · mostly one tap per question.</p>
        {!open && (
          <Doodle name="arrow" size={52} className="pointer-events-none absolute -bottom-8 right-24 hidden -rotate-6 text-ink sm:block" />
        )}
        {!open && (
          <button
            type="button"
            onClick={start}
            className="tap mt-3 w-full border-2 border-ink bg-ink px-5 py-3 text-lg font-bold text-cream hover:bg-door sm:w-auto"
          >
            Start my ticket →
          </button>
        )}
      </aside>
      {inline && open && (
        <section id="ticket" className="mt-4 scroll-mt-4" aria-label="Rate this place">
          <ReviewTicket venue={{ id: place.id, name: place.name, area: place.area, isNew: false }} />
        </section>
      )}
      {!open && <StickyBar name={place.name} onClick={inline ? start : toPrompt} />}
    </>
  );
}
