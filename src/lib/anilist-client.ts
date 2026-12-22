// Shared AniList GraphQL client — safe to use from both server and browser.
// Server pages wrap these calls in 'use cache' (see lib/anilist.ts) so the
// public API's rate limit (~30 req/min) is rarely touched.

export type MediaType = 'ANIME' | 'MANGA';

export interface MediaCardData {
  id: number;
  type: MediaType;
  title: string;
  cover: string;
  color: string | null;
  score: number | null;
  format: string | null;
  episodes: number | null;
  chapters: number | null;
  status: string | null;
  season: string | null;
  year: number | null;
  genres: string[];
  /** Next episode, for airing shows */
  nextEpisode?: { episode: number; airingAt: number } | null;
}

/** GraphQL fields every media card needs. Paste inside a `media { … }` / `node { … }`. */
export const MEDIA_CARD_FIELDS = `
  id type
  title { english romaji }
  coverImage { extraLarge large color }
  averageScore meanScore
  format episodes chapters status season seasonYear startDate { year }
  genres
  nextAiringEpisode { episode airingAt }
`;

const STATUS: Record<string, string> = {
  RELEASING: 'Releasing',
  FINISHED: 'Finished',
  NOT_YET_RELEASED: 'Upcoming',
  HIATUS: 'Hiatus',
  CANCELLED: 'Cancelled',
};

export function prettyFormat(f: string | null | undefined) {
  if (!f) return null;
  return { TV_SHORT: 'TV Short', MOVIE: 'Movie', SPECIAL: 'Special', MUSIC: 'Music', NOVEL: 'Light Novel', ONE_SHOT: 'One Shot', MANGA: 'Manga' }[f] ?? f;
}

/* eslint-disable @typescript-eslint/no-explicit-any -- raw GraphQL payloads */
export function toCard(m: any): MediaCardData {
  const score = m.averageScore ?? m.meanScore;
  return {
    id: m.id,
    type: m.type ?? 'ANIME',
    title: m.title?.english || m.title?.romaji || 'Untitled',
    cover: m.coverImage?.extraLarge || m.coverImage?.large,
    color: m.coverImage?.color ?? null,
    score: score ? score / 10 : null,
    format: prettyFormat(m.format),
    episodes: m.episodes ?? null,
    chapters: m.chapters ?? null,
    status: m.status ? STATUS[m.status] ?? m.status : null,
    season: m.season ? m.season.charAt(0) + m.season.slice(1).toLowerCase() : null,
    year: m.seasonYear ?? m.startDate?.year ?? null,
    genres: m.genres ?? [],
    nextEpisode: m.nextAiringEpisode ?? null,
  };
}

export class AniListError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
  }
}

/** Minimal GraphQL POST with one polite retry on rate-limit. */
export async function gql<T = any>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const res = await fetch('https://graphql.anilist.co', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ query, variables }),
    });
    if (res.status === 429 && attempt === 0) {
      const wait = Number(res.headers.get('Retry-After') ?? 2);
      await new Promise((r) => setTimeout(r, Math.min(wait, 5) * 1000));
      continue;
    }
    const json = await res.json().catch(() => null);
    if (!res.ok || json?.errors) {
      throw new AniListError(json?.errors?.[0]?.message ?? `AniList ${res.status}`, res.status);
    }
    return json.data as T;
  }
  throw new AniListError('AniList rate limit — try again in a moment', 429);
}
/* eslint-enable @typescript-eslint/no-explicit-any */

// ─── Shared enums for filters ───────────────────────────────────────────────

export const GENRES = [
  'Action', 'Adventure', 'Comedy', 'Drama', 'Ecchi', 'Fantasy', 'Horror', 'Mahou Shoujo', 'Mecha',
  'Music', 'Mystery', 'Psychological', 'Romance', 'Sci-Fi', 'Slice of Life', 'Sports', 'Supernatural', 'Thriller',
];

export const SEASONS = ['WINTER', 'SPRING', 'SUMMER', 'FALL'] as const;
export type Season = (typeof SEASONS)[number];

export const ANIME_FORMATS = ['TV', 'TV_SHORT', 'MOVIE', 'SPECIAL', 'OVA', 'ONA', 'MUSIC'];
export const MANGA_FORMATS = ['MANGA', 'NOVEL', 'ONE_SHOT'];
export const STATUSES = ['RELEASING', 'FINISHED', 'NOT_YET_RELEASED', 'HIATUS', 'CANCELLED'];

export const SORTS: { value: string; label: string }[] = [
  { value: 'TRENDING_DESC', label: 'Trending' },
  { value: 'POPULARITY_DESC', label: 'Popularity' },
  { value: 'SCORE_DESC', label: 'Average score' },
  { value: 'FAVOURITES_DESC', label: 'Favourites' },
  { value: 'START_DATE_DESC', label: 'Release date' },
  { value: 'TITLE_ROMAJI', label: 'Title' },
];

export function seasonOf(date: Date): { season: Season; year: number } {
  const m = date.getMonth();
  const season: Season = m <= 2 ? 'WINTER' : m <= 5 ? 'SPRING' : m <= 8 ? 'SUMMER' : 'FALL';
  return { season, year: date.getFullYear() };
}

export function titleCase(s: string) {
  return s
    .toLowerCase()
    .split(/[_\s]/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}
