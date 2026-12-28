import { ImageResponse } from 'next/og';

export const size = { width: 512, height: 512 };
export const contentType = 'image/png';

/** App icon: "AD" monogram, crimson on the site's near-black. */
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#07080B',
          borderRadius: 112,
          fontSize: 260,
          fontWeight: 900,
          letterSpacing: -18,
          color: '#ffffff',
        }}
      >
        A<span style={{ color: '#E63946' }}>D</span>
      </div>
    ),
    size,
  );
}
