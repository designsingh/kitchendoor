// "Places workers ask about": the chains hospitality workers most often ask about before taking a job.
// Each entry is a directory id we checked by hand against our own data (City of Toronto DineSafe directory, or the job-posting
// venues). Name-only matches are NOT trusted: e.g. "Joey Turks Island Grill" is a different (Caribbean) restaurant.
// At build time we look each id up in the directory shards; an id that has dropped out of the data is skipped, so the list
// can never link to a page that doesn't exist. Nothing here says anything about what a workplace is like.
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { shardOf } from './dshash.mjs';
import { venues, jobs } from './data';
import { jobIsOpen } from './indexable.mjs';
import placeAliases from './generated/place-aliases.json';

export type ChainLocation = {
  id: string;
  /** how the entry is named in our data */
  name: string;
  /** street address (directory) or city (job venues without a street) */
  where: string;
  /** the page that shows this location's tickets, inspections and jobs */
  href: string;
  openJobs: number;
};

type Entry = { id: string; source: 'directory' | 'jobs'; label?: string };

export const CHAINS: { brand: string; entries: Entry[] }[] = [
  {
    brand: 'Earls',
    entries: [
      { id: 'earls-kitchen-bar-150-m5h-1j9', source: 'directory' },
      { id: 'earls-kitchen-bar-603-m5v-1m5', source: 'directory' },
      { id: 'earls-kitchen-and-bar-55-m4w-1a5', source: 'directory' },
      { id: 'earls-restaurant-3401-m6a-2t9', source: 'directory' },
      { id: 'earls-kitchen-bar-199-m9c-1a7', source: 'directory' },
    ],
  },
  {
    brand: 'JOEY',
    entries: [
      { id: 'joey-restaurant-king-street-20-m5h-1c4', source: 'directory' },
      { id: 'joey-1-m5g-1z3', source: 'directory' },
      { id: 'joey-yorkdale-3401-m6a-2t9', source: 'directory' },
      { id: 'joey-restaurant-sherway-25-m9c-1b8', source: 'directory' },
      { id: 'joey-don-mills-grill-lounge-1090-m3c-3r6', source: 'directory' },
      { id: 'joey-markville-markham', source: 'jobs' },
    ],
  },
  {
    brand: 'The Keg',
    entries: [
      { id: 'the-keg-steakhouse-165-m5h-3r8', source: 'directory' },
      { id: 'the-keg-steakhouse-bar-560-m5v-1m3', source: 'directory' },
      { id: 'the-keg-38-m5e-1a5', source: 'directory' },
      { id: 'the-keg-mansion-restaurant-515-m4y-2h7', source: 'directory' },
      { id: 'the-keg-2201-m4s-2b2', source: 'directory' },
      { id: 'the-keg-1977-m3b-2m3', source: 'directory' },
      { id: 'the-keg-steakhouse-bar-60-m1h-2z1', source: 'directory' },
      { id: 'the-keg-steakhouse-and-bar-5015-m2n-5p1', source: 'directory' },
      { id: 'the-keg-steakhouse-bar-25-m9c-1b8', source: 'directory' },
      { id: 'the-keg-steakhouse-bar-dixon-road-927-m9w-1j8', source: 'directory' },
    ],
  },
  {
    brand: 'Cactus Club',
    entries: [
      { id: 'cactus-club-cafe-100-m5x-1k7', source: 'directory' },
      { id: 'cactus-club-cafe-4841-m2n-5x2', source: 'directory' },
      { id: 'cactus-club-cafe-25-m9c-1b8', source: 'directory' },
    ],
  },
  {
    brand: "Jack Astor's",
    entries: [
      { id: 'jack-astors-144-m5j-1g2', source: 'directory' },
      { id: 'jack-astors-bar-grill-10-m5b-2g9', source: 'directory' },
      { id: 'jack-astors-2-m4w-1a8', source: 'directory' },
      { id: 'jack-astors-bar-grill-1090-m3c-3r6', source: 'directory' },
      { id: 'jack-astors-bar-grill-1900-m9c-5h5', source: 'directory' },
      { id: 'jack-astors-bar-grill-580-m1p-2k2', source: 'directory' },
      { id: 'jack-astors-bar-and-grill-25-m9w-6a2', source: 'directory' },
    ],
  },
  {
    brand: 'Moxies',
    entries: [
      { id: 'moxies-grill-and-bar-70-m5j-2m4', source: 'directory' },
      { id: 'moxies-classic-grill-300-m1p-4p5', source: 'directory' },
      { id: 'moxies-1800-m2j-5a7', source: 'directory' },
      { id: 'moxies-classic-grill-55-m9w-7k7', source: 'directory' },
    ],
  },
];

type DsShardRecord = { id: string; n: string; st?: string; u?: string; p?: string; a?: 1 };

function directoryRecord(id: string): DsShardRecord | null {
  const f = join(process.cwd(), 'public', 'data', 'ds', 's', `${shardOf(id)}.json`);
  if (!existsSync(f)) return null;
  const shard = JSON.parse(readFileSync(f, 'utf8')) as Record<string, DsShardRecord>;
  return shard[id] ?? null;
}

const openJobsFor = (venueId: string) => jobs.filter((j) => j.venueId === venueId && jobIsOpen(j)).length;

function resolve(e: Entry): ChainLocation | null {
  if (e.source === 'jobs') {
    const v = venues.find((x) => x.id === e.id);
    if (!v) return null;
    return { id: v.id, name: e.label ?? v.name, where: [v.location.street, v.location.city].filter(Boolean).join(' · '), href: `/venues/${v.id}/`, openJobs: openJobsFor(v.id) };
  }
  // a directory record that was merged into a job/review venue (scripts/build-directory.mjs): use that one page
  const merged = (placeAliases as Record<string, string>)[e.id];
  if (merged) return resolve({ id: merged, source: 'jobs', label: e.label });
  const r = directoryRecord(e.id);
  if (!r) return null;
  const street = [r.st, r.u].filter(Boolean).join(', ');
  return {
    id: r.id,
    name: e.label ?? r.n,
    where: [street, r.p ? `Toronto ${r.p.slice(0, 3)}` : 'Toronto'].filter(Boolean).join(' · '),
    // directory records that have a static venue page redirect /place/ -> /venues/; link the final page directly
    href: r.a ? `/venues/${r.id}/` : `/place/${r.id}/`,
    openJobs: openJobsFor(r.id),
  };
}

export function chainsWithLocations(): { brand: string; locations: ChainLocation[] }[] {
  return CHAINS.map((c) => ({ brand: c.brand, locations: c.entries.map(resolve).filter((x): x is ChainLocation => x !== null) })).filter(
    (c) => c.locations.length > 0,
  );
}
