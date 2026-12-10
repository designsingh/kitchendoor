import { ImageResponse } from 'next/og';
import { readFile } from 'fs/promises';
import { join } from 'path';

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_TYPE = 'image/png';

const font = (f: string) => readFile(join(process.cwd(), 'assets', 'fonts', f));

type Ticket = {
  /** small label top-right */
  kicker?: string;
  title: string;
  /** summary rows: [label, value]. Values are data, set in Plex Mono. */
  lines?: [string, string][];
  /** call to action at the bottom */
  cta: string;
};

/**
 * Calm share card: cream ground, one soft card with a 1px warm-grey border, Inter for text, IBM Plex Mono for data,
 * rust as the single accent. Matches the site's calmer design language (no typewriter type, no dashed ticket rules).
 */
export async function ticketImage({ kicker = 'ANONYMOUS STAFF REVIEWS', title, lines = [], cta }: Ticket) {
  const [inter, interBold, plex, plexBold] = await Promise.all([
    font('Inter-Regular.ttf'),
    font('Inter-Bold.ttf'),
    font('IBMPlexMono-Regular.ttf'),
    font('IBMPlexMono-Bold.ttf'),
  ]);
  const size = title.length > 46 ? 56 : title.length > 28 ? 68 : 80;
  const rows = lines.slice(0, 4);
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#F4F0E4', padding: 36, fontFamily: 'Inter' }}>
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            background: '#FBF9F3',
            border: '2px solid #DDD6C4',
            borderRadius: 20,
            padding: '36px 52px 32px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <span style={{ display: 'flex', fontWeight: 700, fontSize: 34, letterSpacing: -1, color: '#C2410C' }}>86</span>
              <span style={{ display: 'flex', fontWeight: 700, fontSize: 34, letterSpacing: -1, color: '#16130E' }}>list</span>
            </div>
            <span style={{ display: 'flex', fontSize: 20, fontWeight: 700, letterSpacing: 2.5, color: '#6F6958' }}>{kicker}</span>
          </div>

          <div style={{ display: 'flex', flex: 1, marginTop: 28 }}>
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: rows.length ? 1.25 : 1, paddingRight: rows.length ? 40 : 0 }}>
              <div style={{ display: 'flex', fontWeight: 700, fontSize: size, lineHeight: 1.08, letterSpacing: -1.5, color: '#16130E' }}>{title}</div>
            </div>
            {rows.length > 0 && (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  flex: 1,
                  borderLeft: '2px solid #DDD6C4',
                  paddingLeft: 40,
                  gap: 18,
                }}
              >
                {rows.map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ display: 'flex', fontSize: 22, color: '#6F6958' }}>{k}</span>
                    <span style={{ display: 'flex', fontFamily: 'Plex', fontWeight: 700, fontSize: 32, color: '#16130E' }}>{v}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 24, paddingTop: 22, borderTop: '2px solid #DDD6C4' }}>
            <span style={{ display: 'flex', fontSize: 30, fontWeight: 700, color: '#C2410C' }}>{cta} →</span>
            <span style={{ display: 'flex', fontFamily: 'Plex', fontSize: 26, color: '#6F6958' }}>86list.ca</span>
          </div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: 'Inter', data: inter, weight: 400, style: 'normal' },
        { name: 'Inter', data: interBold, weight: 700, style: 'normal' },
        { name: 'Plex', data: plex, weight: 400, style: 'normal' },
        { name: 'Plex', data: plexBold, weight: 700, style: 'normal' },
      ],
    }
  );
}
