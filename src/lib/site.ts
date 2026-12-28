// Single source of truth for SEO: site URL, name, copy and keywords.

/**
 * Absolute site URL, used for canonical links, sitemap and social cards.
 * Set NEXT_PUBLIC_SITE_URL once you have a custom domain; on Vercel the
 * production domain is picked up automatically.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  (process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`) ||
  'http://localhost:3000'
).replace(/\/$/, '');

export const SITE_NAME = 'AniDeen';

export const SITE_TAGLINE = 'Discover, track & explore anime and manga';

export const SITE_DESCRIPTION =
  'AniDeen is a free anime and manga database and tracker. Browse 20,000+ titles, see seasonal charts, the weekly airing schedule, top 100 rankings, characters, voice actors and studios — and keep your own watch list.';

export const SITE_KEYWORDS = [
  'anime',
  'manga',
  'anime list',
  'anime tracker',
  'anime database',
  'seasonal anime',
  'anime schedule',
  'airing schedule',
  'top anime',
  'top 100 anime',
  'anime rankings',
  'anime characters',
  'voice actors',
  'anime recommendations',
  'where to watch anime',
  'AniDeen',
];

export const GITHUB_URL = 'https://github.com/iamfardinn/Anideen';

/** Serialise JSON-LD safely (escapes "<" so data can't close the script tag). */
export function jsonLd(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, '\\u003c') };
}

/** Trim text to a search-snippet-friendly length on a word boundary. */
export function snippet(text: string, max = 158) {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  return clean.slice(0, clean.lastIndexOf(' ', max - 1)).replace(/[,.;:—-]+$/, '') + '…';
}
