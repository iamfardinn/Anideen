import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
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
          fontSize: 92,
          fontWeight: 900,
          letterSpacing: -6,
          color: '#ffffff',
        }}
      >
        A<span style={{ color: '#E63946' }}>D</span>
      </div>
    ),
    size,
  );
}
