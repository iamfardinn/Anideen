import { ImageResponse } from 'next/og';
import { SITE_NAME, SITE_TAGLINE } from '@/lib/site';

// Default share card for every page that doesn't set its own image
// (anime/manga/character pages use their AniList artwork instead).

export const alt = `${SITE_NAME} — ${SITE_TAGLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          background: '#07080B',
          color: '#fff',
          position: 'relative',
        }}
      >
        {/* Accent slab, as on the site */}
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: 0,
            bottom: 0,
            width: 470,
            background: '#E63946',
            clipPath: 'polygon(22% 0, 100% 0, 100% 100%, 0 100%)',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'flex-end',
            padding: 30,
            fontSize: 150,
            fontWeight: 900,
            color: 'rgba(255,255,255,0.9)',
            letterSpacing: -6,
          }}
        >
          ANIME
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 80px', gap: 18, width: 820 }}>
          <div style={{ fontSize: 24, letterSpacing: 8, color: '#E63946', textTransform: 'uppercase' }}>
            Anime &amp; manga database
          </div>
          <div style={{ display: 'flex', fontSize: 130, fontWeight: 900, letterSpacing: -6, lineHeight: 1 }}>
            ANI<span style={{ color: '#E63946' }}>DEEN</span>
          </div>
          <div style={{ fontSize: 38, color: 'rgba(255,255,255,0.75)', lineHeight: 1.25 }}>
            Seasonal charts · Airing schedule · Top 100 · Your own watch list
          </div>
        </div>
      </div>
    ),
    size,
  );
}
