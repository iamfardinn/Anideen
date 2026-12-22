import { cacheLife } from 'next/cache';

// ─── Types ──────────────────────────────────────────────────────────────────

export interface CharacterFact {
  label: string;
  value: string;
}

export interface Character {
  id: number;
  role: 'MAIN' | 'SUPPORTING' | 'BACKGROUND';
  name: string;
  nativeName: string | null;
  image: string;
  age: string | null;
  gender: string | null;
  bloodType: string | null;
  birthday: string | null;
  favourites: number;
  voiceActor: string | null;
  /** Key/value facts pulled out of the bio ("Height: 188 cm", "Team: …") */
  facts: CharacterFact[];
  /** Bio prose with markdown, spoilers and fact lines removed */
  bio: string;
}

export interface AnimeDetail {
  id: number;
  title: string;
  romaji: string;
  native: string | null;
  cover: string;
  banner: string | null;
  color: string | null;
  score: number | null;
  popularity: number;
  favourites: number;
  episodes: number | null;
  duration: number | null;
  status: string;
  season: string | null;
  year: number | null;
  format: string | null;
  genres: string[];
  description: string;
  studio: string | null;
  rankRated: number | null;
  rankPopular: number | null;
  trailerUrl: string | null;
  characters: Character[];
}

// ─── Query ──────────────────────────────────────────────────────────────────

const DETAIL_QUERY = `
  query ($id: Int) {
    Media(id: $id, type: ANIME) {
      id
      title { english romaji native }
      coverImage { extraLarge color }
      bannerImage
      averageScore
      popularity
      favourites
      episodes
      duration
      status
      season
      seasonYear
      format
      genres
      description(asHtml: false)
      studios(isMain: true) { nodes { name } }
      rankings { rank type allTime }
      trailer { id site }
      characters(sort: [ROLE, FAVOURITES_DESC], perPage: 10) {
        edges {
          role
          voiceActors(language: JAPANESE) { name { full } }
          node {
            id
            name { full native }
            image { large }
            age
            gender
            bloodType
            dateOfBirth { month day }
            favourites
            description
          }
        }
      }
    }
  }
`;

/* eslint-disable @typescript-eslint/no-explicit-any -- raw GraphQL payload */
export async function getAnimeDetail(id: number): Promise<AnimeDetail | null> {
  'use cache';
  cacheLife('hours');

  let media: any;
  try {
    const res = await fetch('https://graphql.anilist.co', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ query: DETAIL_QUERY, variables: { id } }),
    });
    if (!res.ok) return null;
    media = (await res.json())?.data?.Media;
  } catch {
    return null;
  }
  if (!media) return null;

  const rank = (type: string) =>
    media.rankings?.find((r: any) => r.type === type && r.allTime)?.rank ?? null;

  const trailerUrl =
    media.trailer?.site === 'youtube' ? `https://www.youtube.com/watch?v=${media.trailer.id}` : null;

  return {
    id: media.id,
    title: media.title.english || media.title.romaji,
    romaji: media.title.romaji,
    native: media.title.native,
    cover: media.coverImage.extraLarge,
    banner: media.bannerImage,
    color: media.coverImage.color,
    score: media.averageScore ? media.averageScore / 10 : null,
    popularity: media.popularity ?? 0,
    favourites: media.favourites ?? 0,
    episodes: media.episodes,
    duration: media.duration,
    status: prettyStatus(media.status),
    season: media.season ? titleCase(media.season) : null,
    year: media.seasonYear,
    format: media.format ? media.format.replace('_', ' ') : null,
    genres: media.genres ?? [],
    description: cleanSynopsis(media.description ?? ''),
    studio: media.studios?.nodes?.[0]?.name ?? null,
    rankRated: rank('RATED'),
    rankPopular: rank('POPULAR'),
    trailerUrl,
    characters: (media.characters?.edges ?? [])
      .filter((e: any) => e.node?.image?.large && !e.node.image.large.includes('default'))
      .map((e: any): Character => {
        const { facts, bio } = parseCharacterBio(e.node.description ?? '');
        const dob = e.node.dateOfBirth;
        return {
          id: e.node.id,
          role: e.role,
          name: e.node.name.full,
          nativeName: e.node.name.native,
          image: e.node.image.large,
          // AniList ages look like "15-" or "15-24" (age across the series)
          age: e.node.age ? String(e.node.age).replace(/-$/, '') : null,
          gender: e.node.gender,
          bloodType: e.node.bloodType,
          birthday: dob?.month && dob?.day ? `${MONTHS[dob.month - 1]} ${dob.day}` : null,
          favourites: e.node.favourites ?? 0,
          voiceActor: e.voiceActors?.[0]?.name?.full ?? null,
          facts,
          bio,
        };
      }),
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

// ─── Text cleanup ───────────────────────────────────────────────────────────

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function titleCase(s: string) {
  return s.charAt(0) + s.slice(1).toLowerCase();
}

function prettyStatus(s: string) {
  return (
    { RELEASING: 'Airing', FINISHED: 'Completed', NOT_YET_RELEASED: 'Upcoming', HIATUS: 'Hiatus', CANCELLED: 'Cancelled' }[s] ??
    titleCase(s)
  );
}

function decodeEntities(s: string) {
  return s
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&mdash;/g, '—');
}

function cleanSynopsis(raw: string) {
  return decodeEntities(
    raw
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/\(Source:[^)]*\)/gi, '')
      .replace(/\[Written by[^\]]*\]/gi, '')
      .replace(/Note:[\s\S]*$/i, ''),
  )
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Turns AniList's markdown bio into facts ("__Height:__ 188 cm") + clean prose. */
export function parseCharacterBio(raw: string): { facts: CharacterFact[]; bio: string } {
  const text = decodeEntities(raw)
    .replace(/~![\s\S]*?!~/g, '') // spoilers
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') // links
    .replace(/<[^>]+>/g, '');

  const facts: CharacterFact[] = [];
  const prose: string[] = [];
  const FACT = /^\s*(?:__|\*\*)\s*([^_*:]{1,24}?)\s*:?\s*(?:__|\*\*)\s*:?\s*(.+)$/;

  for (const line of text.split('\n')) {
    const m = line.match(FACT);
    if (m) {
      const label = m[1].trim();
      const value = m[2].replace(/[_*]/g, '').trim();
      // Skip things we already show from structured fields
      if (value && !/^(age|birthday|blood type|gender)$/i.test(label) && facts.length < 6) {
        facts.push({ label, value });
      }
      continue;
    }
    prose.push(line);
  }

  const bio = prose
    .join('\n')
    .replace(/[_*]{1,2}([^_*]+)[_*]{1,2}/g, '$1')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return { facts, bio };
}
