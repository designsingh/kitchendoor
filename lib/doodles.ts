/**
 * Hand-drawn doodles: wobbly ink lines, drawn by hand-placing the points (no generator), stroke = currentColor so they
 * inherit the page ink. One string per doodle so the same art renders from React (components/Doodle.tsx) and from the
 * Pages Function that renders directory pages (functions/_place.ts). All are decorative: aria-hidden, no JS, ~300-700 bytes.
 */
type D = { vb: string; body: string };

const P = (d: string, extra = '') => `<path d="${d}"${extra}/>`;
const FILL = ' fill="currentColor" stroke="none"';
const SOFT = ' fill="currentColor" fill-opacity=".12"';

export const doodles = {
  /** ticket spike with two tickets stabbed on it */
  spike: {
    vb: '0 0 64 64',
    body:
      P('M7 55 C16 60 47 59 57 53 C53 49 14 49 7 55 Z') +
      P('M30 51 L31.6 7 L33.3 7.5 L34.4 51') +
      P('M19.5 39 L44 36.5 L45.6 46.5 L21 48.4 Z', SOFT) +
      P('M24 42.5 L38.5 41 M24.5 45.3 L34 44.5') +
      P('M22 25 C28 23.5 36 23 43 21.8 L44.8 31 C37 32.4 30 32.6 23.6 33.6 Z', SOFT) +
      P('M26 28 L38 26.6'),
  },
  /** chef's knife, tip pointing left */
  knife: {
    vb: '0 0 64 64',
    body:
      P('M4.5 43 C13 31 29 22.5 44.5 21.5 L44 36.5 C29 40 15 45 4.5 43 Z', SOFT) +
      P('M10 40.5 C19 34.5 30 31 42.5 30') +
      P('M44 24.5 C48 23.5 54 24 58.5 24.8 L58 33.8 C53 34.4 48 34.8 44 35') +
      P('M49 29.2 m-1 0 a1 1 0 1 0 2 0 a1 1 0 1 0 -2 0 M54.5 29.2 m-1 0 a1 1 0 1 0 2 0 a1 1 0 1 0 -2 0'),
  },
  /** burnt pan with smoke */
  pan: {
    vb: '0 0 64 64',
    body:
      P('M7 32 C16 33 32 32.4 41.5 32 C41 45 37 52.5 24.5 52.5 C12 52.5 7.5 45 7 32 Z', SOFT) +
      P('M5 31 L43 31.4') +
      P('M42 33.5 L60.5 30 L61 35 L41.5 37') +
      P('M17.5 41 C20 37.5 28.5 37.6 30.5 41 C28.5 45 20 45 17.5 41 Z', FILL) +
      P('M15 26 C11 21 19 18.5 15.5 13 C13 9.4 18 6.6 16.6 3 M27 26.5 C23.5 21.5 31 18 27.4 12.5 M37 25 C34 21 39 18 36.5 14'),
  },
  /** coffee-ring stain with a drip */
  ring: {
    vb: '0 0 64 64',
    body:
      P('M32 8.5 C46 7 57.5 18 56 32 C54.7 47 42 57.5 28 55.5 C14 53.4 6.6 41 9 28 C11 15.6 21 9.5 33 9.4') +
      P('M38 12.5 C49.5 16 55 27 51 38.5 C47.5 48.5 38 53.5 27.5 52.2', ' stroke-opacity=".5"') +
      P('M50.5 54 C48 59.5 54.5 61 52.5 55.6', SOFT) +
      P('M29 24.5 C32 23.5 35 24 36 26', ' stroke-opacity=".35"'),
  },
  /** mop bucket with a mop */
  mop: {
    vb: '0 0 64 64',
    body:
      P('M12.5 33.5 C20 35 36 34.6 47.5 33 L43.6 58.5 C35 60 25 59.6 18 58.4 Z', SOFT) +
      P('M10 33.4 C20 31.8 38 31.8 50 33.2') +
      P('M16.4 41.4 C22 38.5 28 44.5 34 41 C38 38.8 41 42 44 40.4') +
      P('M38 33 C43 24 48.5 14 54 5.5') +
      P('M50.6 6.4 C48.5 11 47 14 46 17.5 M54 5.8 C54.3 10.5 53.4 14.5 52.6 18 M57 6.6 C59.4 10.4 59.6 14.2 59 17') +
      P('M22 28 m-2 0 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0 M29 23 m-1.3 0 a1.3 1.3 0 1 0 2.6 0 a1.3 1.3 0 1 0 -2.6 0'),
  },
  /** ladle */
  ladle: {
    vb: '0 0 64 64',
    body:
      P('M6.5 7 C17.5 12.5 33 24 41 33.5') +
      P('M4 7.2 m-2.4 0 a2.4 2.4 0 1 0 4.8 0 a2.4 2.4 0 1 0 -4.8 0') +
      P('M37 35 C39.6 27 55 28 58 38.5 C60.5 50 46.5 57 38.5 47.2 C35.8 43.5 35.4 38.6 37 35 Z', SOFT) +
      P('M41.5 42.5 C45 45 51 44.5 54 40', ' stroke-opacity=".5"'),
  },
  /** tip jar */
  jar: {
    vb: '0 0 64 64',
    body:
      P('M13.5 8.5 C25 7.5 40 7.5 50.5 8.5 L50 15.4 C38 16.4 26 16.4 14 15.4 Z', SOFT) +
      P('M17.5 15.5 C11.5 25 12 46 17.8 56.2 C27 58.2 38 58 46.2 56.2 C52.6 46.5 52.4 25 46.5 15.5') +
      P('M25.5 51 m-5 0 a5 4 0 1 0 10 0 a5 4 0 1 0 -10 0 M38.5 52 m-5 0 a5 4 0 1 0 10 0 a5 4 0 1 0 -10 0 M32 45.5 m-5 0 a5 4 0 1 0 10 0 a5 4 0 1 0 -10 0') +
      '<text x="32" y="36" text-anchor="middle" font-size="12" fill="currentColor" stroke="none" style="font-family:var(--font-hand),cursive;font-weight:700">tips</text>',
  },
  /** rat in a chef's hat, for the 404 */
  rat: {
    vb: '0 0 96 80',
    body:
      P('M8 59 C6 53 10 49 14 47.4 C18 37 34 33 48 38.6 C62 43 70 53 66.4 62.6 L14 64.6 C10 64.6 8.2 62.6 8 59 Z', SOFT) +
      P('M19 43 C13 36.5 21.4 31.5 26.4 37.5') +
      P('M16 50.6 m-1.7 0 a1.7 1.7 0 1 0 3.4 0 a1.7 1.7 0 1 0 -3.4 0', FILL) +
      P('M8 57.6 m-2.2 0 a2.2 2.2 0 1 0 4.4 0 a2.2 2.2 0 1 0 -4.4 0', FILL) +
      P('M10 59.4 L0.6 55 M10.4 61.4 L1.4 64') +
      P('M66.4 61 C80 63.4 84.4 50.6 92 54.6 C96.4 57 94.4 65 88 66.6') +
      P('M20 34.6 C11 30.4 12.5 18 22.6 19.6 C22.4 9.6 38.4 7.4 40.4 17.6 C49 14 55 24.6 46.4 32.6 Z', SOFT) +
      P('M20.6 35 C28 37.6 38 37.4 46 33') +
      P('M22.6 64.6 L22.4 70.4 L29 70.6 M50.4 64 L50.6 70.4 L57 70.4') +
      P('M78.5 28 C80 24 84 23.5 85 27 C86.4 30.6 82 31.4 82.4 35 M82.2 38.4 L82.6 39.4', ' stroke-opacity=".8"'),
  },
  /** scribbled arrow, curling down-left to point at a button */
  arrow: {
    vb: '0 0 64 64',
    body:
      P('M6.5 7 C22 3.5 44 10 47.6 30 C49.4 40 45 48.6 38 53.4') +
      P('M25.8 48.4 L37.4 54.4 L43.4 42.2'),
  },
  /** chef hat */
  hat: {
    vb: '0 0 64 64',
    body:
      P('M15 40 C5 36.4 7 21.4 19 23.6 C20.2 11 40.6 9.6 43.6 21.4 C56.4 18 61 35 48.6 39.6 Z', SOFT) +
      P('M15.6 40.4 C25 43 38.5 43 48.4 40') +
      P('M16.6 41.6 L17.4 55.6 C27 58 37.6 58 46.4 55.6 L47.2 41') +
      P('M26.5 47 L26.8 54 M32 47.8 L32.2 54.8 M37.6 47 L37.5 54', ' stroke-opacity=".5"'),
  },
  /** order-up bell */
  bell: {
    vb: '0 0 64 64',
    body:
      P('M12 46 C10.6 30 19.4 17 32.2 16.6 C45 16.4 53.6 29.6 52 46 Z', SOFT) +
      P('M7.4 46.4 C20 48.4 44 48 57 46.2 L57.4 51.6 C44 53.4 21 53.6 7.2 51.8 Z') +
      P('M32 16.4 L32.4 10.6 M28.6 10 C30.5 8.6 34.4 8.6 36.2 10.2') +
      P('M20.6 38 C21 32 24 27.6 28 25.4', ' stroke-opacity=".5"') +
      P('M55.4 14 L60 10.4 M58 21.6 L63 21 M8.6 14 L4 10.2', ' stroke-opacity=".7"'),
  },
} satisfies Record<string, D>;

export type DoodleName = keyof typeof doodles;

/** Markup for a decorative doodle. `cls` goes on the <svg>. */
export function doodleSvg(name: DoodleName, cls = '', size?: number): string {
  const d: D = doodles[name];
  const dims = size ? ` width="${size}" height="${Math.round((size * Number(d.vb.split(' ')[3])) / Number(d.vb.split(' ')[2]))}"` : '';
  return `<svg class="doodle ${cls}" viewBox="${d.vb}"${dims} fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${d.body}</svg>`;
}
