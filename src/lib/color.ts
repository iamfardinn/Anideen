// Per-series theming: AniList gives each title a dominant cover colour.
// These helpers turn it into a palette that stays readable (WCAG AA) on the
// light "paper" panels and on the dark page frame.

type RGB = [number, number, number];

const PAPER: RGB = [238, 236, 232]; // #EEECE8
const FALLBACK = '#E63946';

function hexToRgb(hex: string): RGB | null {
  const m = hex.replace('#', '').match(/^([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
  return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : null;
}

function rgbToHex([r, g, b]: RGB) {
  return '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
}

function luminance([r, g, b]: RGB) {
  const c = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

function contrast(a: RGB, b: RGB) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function mix(a: RGB, b: RGB, t: number): RGB {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

/** Make sure very grey/washed cover colours still read as an accent. */
function saturate([r, g, b]: RGB): RGB {
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  if (max - min > 40) return [r, g, b];
  // Too grey: push channels away from their mean
  const mean = (r + g + b) / 3;
  const k = 2.2;
  return [r, g, b].map((v) => Math.max(0, Math.min(255, mean + (v - mean) * k))) as RGB;
}

export interface SeriesPalette {
  /** Shapes, slabs, glows */
  accent: string;
  /** Accent text on the light paper panels (≥ 4.5:1) */
  accentInk: string;
  /** Text colour to put on top of an accent fill */
  onAccent: string;
  /** Page frame background: near-black tinted with the accent */
  frame: string;
}

export function seriesPalette(color: string | null): SeriesPalette {
  const base = saturate(hexToRgb(color ?? FALLBACK) ?? hexToRgb(FALLBACK)!);

  let ink = base;
  for (let t = 0.1; contrast(ink, PAPER) < 4.5 && t <= 1; t += 0.1) {
    ink = mix(base, [0, 0, 0], t);
  }

  const onAccent = contrast(base, [255, 255, 255]) >= 3 ? '#ffffff' : '#0b0c10';

  return {
    accent: rgbToHex(base),
    accentInk: rgbToHex(ink),
    onAccent,
    frame: rgbToHex(mix([7, 8, 11], base, 0.09)),
  };
}
