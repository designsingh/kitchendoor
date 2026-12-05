import staticJson from './generated/directory-static.json';
import metaJson from './generated/directory-meta.json';

/** One DineSafe inspection (compact): d date, s status, i infractions [text, severity?][], o outcome on record. */
export type DsInspection = { d: string; s: string; i?: [string, string?][]; o?: string };
/** Directory record as written by scripts/build-directory.mjs. */
export type DsRecord = { id: string; n: string; st: string; u?: string; p?: string; k: string; t: string; ts?: string; a?: 1; i: DsInspection[] };

export const directoryStatic = staticJson as unknown as Record<string, DsRecord>;
export const directoryMeta = metaJson as {
  generatedAt: string | null;
  latestInspection: string | null;
  source: { name: string; dataset: string; licence: string; licenceUrl: string; attribution: string } | null;
  total: number;
  withStaticPage: number;
  /** static venue pages (/venues/<id>/) with an approved review or an open job, i.e. indexable */
  indexableVenues: number;
  /** postal areas that list at least one indexable venue (only these area pages are indexable) */
  indexableFsas: string[];
  byKind: Record<string, number>;
  fsaCounts: Record<string, number>;
};

export const inspectionsFor = (venueId: string): DsRecord | null => directoryStatic[venueId] ?? null;

export const DS_LICENCE_URL = 'https://www.toronto.ca/city-government/data-research-maps/open-data/open-data-licence/';
export const DS_DATASET_URL = 'https://open.toronto.ca/dataset/dinesafe/';
export const DS_HOW_URL = 'https://www.toronto.ca/community-people/health-wellness-care/health-programs-advice/food-safety/dinesafe/';

export const KIND_LABEL: Record<string, string> = {
  restaurant: 'Restaurants', takeout: 'Take-out', cafe: 'Cafés', bakery: 'Bakeries', bar: 'Bars & pubs', banquet: 'Banquet halls', caterer: 'Caterers',
  foodcourt: 'Food court', club: 'Private clubs', icecream: 'Ice cream', truck: 'Food trucks', boat: 'Cruise boats', other: 'Other food businesses',
};

export const fmtDate = (d: string) => {
  const [y, m, day] = d.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, day)).toLocaleDateString('en-CA', { timeZone: 'UTC', year: 'numeric', month: 'short', day: 'numeric' });
};
