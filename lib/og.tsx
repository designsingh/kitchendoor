import { ImageResponse } from 'next/og';
import { readFile } from 'fs/promises';
import { join } from 'path';

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_TYPE = 'image/png';

const font = (f: string) => readFile(join(process.cwd(), 'assets', 'fonts', f));

type Ticket = {
  /** small label top-right of the ticket header */
  kicker?: string;
  title: string;
  /** receipt lines: [label, value] */
  lines?: [string, string][];
  /** hand-written style call to action at the bottom */
  cta: string;
};

/** The lo-fi order-ticket share card: paper, ink border, typewriter title, dotted receipt lines. */
export async function ticketImage({ kicker = 'ORDER TICKET · ANONYMOUS', title, lines = [], cta }: Ticket) {
  const [elite, plex, plexBold] = await Promise.all([font('SpecialElite-Regular.ttf'), font('IBMPlexMono-Regular.ttf'), font('IBMPlexMono-Bold.ttf')]);
  const size = title.length > 46 ? 54 : title.length > 28 ? 66 : 80;
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#16130E', padding: 28 }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#F4F0E4', fontFamily: 'Plex' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 36px', background: '#E8E1CE', borderBottom: '4px dashed #5B5546', fontSize: 26, fontWeight: 700, letterSpacing: 2, color: '#16130E' }}>
            <span style={{ display: 'flex' }}>*** 86LIST ***</span>
            <span style={{ display: 'flex', fontWeight: 400, fontSize: 22, color: '#5B5546' }}>{kicker}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, padding: '28px 44px 10px' }}>
            <div style={{ display: 'flex', fontFamily: 'Elite', fontSize: size, lineHeight: 1.08, color: '#16130E' }}>{title}</div>
            <div style={{ display: 'flex', flexDirection: 'column', marginTop: 26, gap: 10 }}>
              {lines.slice(0, 4).map(([k, v]) => (
                <div key={k} style={{ display: 'flex', alignItems: 'flex-end', fontSize: 30, color: '#16130E' }}>
                  <span style={{ display: 'flex', color: '#5B5546' }}>{k}</span>
                  <span style={{ display: 'flex', flex: 1, borderBottom: '3px dashed #5B5546', margin: '0 12px 8px' }} />
                  <span style={{ display: 'flex', fontWeight: 700 }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 44px 26px', borderTop: '4px dashed #5B5546' }}>
            <span style={{ display: 'flex', fontSize: 34, fontWeight: 700, color: '#C2410C' }}>{cta}</span>
            <span style={{ display: 'flex', fontSize: 30, fontWeight: 700, color: '#16130E' }}>86list.ca</span>
          </div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: 'Elite', data: elite, weight: 400, style: 'normal' },
        { name: 'Plex', data: plex, weight: 400, style: 'normal' },
        { name: 'Plex', data: plexBold, weight: 700, style: 'normal' },
      ],
    }
  );
}
