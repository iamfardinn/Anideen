import { cacheLife } from 'next/cache';
import { gql, MEDIA_CARD_FIELDS, toCard, type MediaCardData, type MediaType } from './anilist-client';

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
  type: MediaType;
  chapters: number | null;
  volumes: number | null;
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
  query ($id: Int, $type: MediaType) {
    Media(id: $id, type: $type) {
      id
      type
      chapters
      volumes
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
  return getMediaDetail(id, 'ANIME');
}

export async function getMediaDetail(id: number, type: MediaType): Promise<AnimeDetail | null> {
  'use cache';
  cacheLife('hours');

  let media: any;
  try {
    const res = await fetch('https://graphql.anilist.co', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ query: DETAIL_QUERY, variables: { id, type } }),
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
    type: media.type,
    chapters: media.chapters ?? null,
    volumes: media.volumes ?? null,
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
    status: media.type === 'MANGA' && media.status === 'RELEASING' ? 'Publishing' : prettyStatus(media.status),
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

// ═════════════════════════════════════════════════════════════════════════════
// Detail-page extras: everything below the hero/cast (relations, stats, …)
// Kept as a second query so the hero streams in first and the AniList
// query-complexity limit isn't hit.
// ═════════════════════════════════════════════════════════════════════════════

export interface MediaExtras {
  romaji: string;
  native: string | null;
  synonyms: string[];
  source: string | null;
  hashtag: string | null;
  startDate: string | null;
  endDate: string | null;
  meanScore: number | null;
  studios: { id: number; name: string; main: boolean }[];
  nextEpisode: { episode: number; airingAt: number } | null;
  tags: { name: string; rank: number; spoiler: boolean }[];
  links: { site: string; url: string; color: string | null; icon: string | null; type: string }[];
  episodes: { title: string; thumbnail: string; url: string; site: string }[];
  relations: { relation: string; media: MediaCardData }[];
  recommendations: MediaCardData[];
  staff: { id: number; name: string; image: string; role: string }[];
  scoreDistribution: { score: number; amount: number }[];
  statusDistribution: { status: string; amount: number }[];
  rankings: { rank: number; context: string; year: number | null; season: string | null; allTime: boolean }[];
  reviews: ReviewSummary[];
}

export interface ReviewSummary {
  id: number;
  summary: string;
  score: number;
  rating: number;
  ratingAmount: number;
  user: { name: string; avatar: string | null };
}

const EXTRAS_QUERY = `
  query ($id: Int) {
    Media(id: $id) {
      title { romaji native }
      synonyms source hashtag meanScore
      startDate { year month day }
      endDate { year month day }
      studios { edges { isMain node { id name } } }
      nextAiringEpisode { episode airingAt }
      tags { name rank isMediaSpoiler }
      externalLinks { site url color icon type }
      streamingEpisodes { title thumbnail url site }
      rankings { rank context year season allTime type }
      stats {
        scoreDistribution { score amount }
        statusDistribution { status amount }
      }
      relations { edges { relationType(version: 2) node { ${MEDIA_CARD_FIELDS} } } }
      recommendations(sort: RATING_DESC, perPage: 12) {
        nodes { mediaRecommendation { ${MEDIA_CARD_FIELDS} } }
      }
      staff(sort: RELEVANCE, perPage: 8) { edges { role node { id name { full } image { large } } } }
      reviews(sort: RATING_DESC, perPage: 6) {
        nodes { id summary score rating ratingAmount user { name avatar { medium } } }
      }
    }
  }
`;

function fuzzyDate(d: { year?: number; month?: number; day?: number } | null) {
  if (!d?.year) return null;
  const m = d.month ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.month - 1] : '';
  return [m, d.day, d.year].filter(Boolean).join(' ').replace(/ (\d{4})$/, ', $1').replace(/^, /, '');
}

/* eslint-disable @typescript-eslint/no-explicit-any -- raw GraphQL payloads */
export async function getMediaExtras(id: number): Promise<MediaExtras | null> {
  'use cache';
  cacheLife('hours');
  let m: any;
  try {
    m = (await gql(EXTRAS_QUERY, { id })).Media;
  } catch {
    return null;
  }
  if (!m) return null;
  return {
    romaji: m.title.romaji,
    native: m.title.native,
    synonyms: m.synonyms ?? [],
    source: m.source ? m.source.replace(/_/g, ' ') : null,
    hashtag: m.hashtag,
    startDate: fuzzyDate(m.startDate),
    endDate: fuzzyDate(m.endDate),
    meanScore: m.meanScore ? m.meanScore / 10 : null,
    studios: (m.studios?.edges ?? []).map((e: any) => ({ id: e.node.id, name: e.node.name, main: e.isMain })),
    nextEpisode: m.nextAiringEpisode,
    tags: (m.tags ?? []).map((t: any) => ({ name: t.name, rank: t.rank, spoiler: t.isMediaSpoiler })),
    links: (m.externalLinks ?? []).map((l: any) => ({ site: l.site, url: l.url, color: l.color, icon: l.icon, type: l.type })),
    episodes: (m.streamingEpisodes ?? []).slice(0, 24),
    relations: (m.relations?.edges ?? [])
      .filter((e: any) => e.node)
      .map((e: any) => ({ relation: e.relationType.replace(/_/g, ' '), media: toCard(e.node) })),
    recommendations: (m.recommendations?.nodes ?? [])
      .map((n: any) => n.mediaRecommendation)
      .filter(Boolean)
      .map(toCard),
    staff: (m.staff?.edges ?? []).map((e: any) => ({
      id: e.node.id,
      name: e.node.name.full,
      image: e.node.image.large,
      role: e.role,
    })),
    scoreDistribution: m.stats?.scoreDistribution ?? [],
    statusDistribution: m.stats?.statusDistribution ?? [],
    rankings: (m.rankings ?? []).map((r: any) => ({
      rank: r.rank,
      context: r.context,
      year: r.year,
      season: r.season,
      allTime: r.allTime,
    })),
    reviews: (m.reviews?.nodes ?? []).map(mapReview),
  };
}

function mapReview(r: any): ReviewSummary {
  return {
    id: r.id,
    summary: r.summary,
    score: r.score,
    rating: r.rating,
    ratingAmount: r.ratingAmount,
    user: { name: r.user?.name ?? 'Anonymous', avatar: r.user?.avatar?.medium ?? null },
  };
}

// ═════════════════════════════════════════════════════════════════════════════
// Character / Staff / Studio / Review pages
// ═════════════════════════════════════════════════════════════════════════════

export interface CharacterPageData {
  id: number;
  name: string;
  native: string | null;
  alternative: string[];
  image: string;
  age: string | null;
  gender: string | null;
  bloodType: string | null;
  birthday: string | null;
  favourites: number;
  facts: CharacterFact[];
  bio: string;
  appearances: { role: string; media: MediaCardData; voiceActors: { id: number; name: string; image: string; language: string }[] }[];
}

export async function getCharacter(id: number): Promise<CharacterPageData | null> {
  'use cache';
  cacheLife('hours');
  let c: any;
  try {
    c = (
      await gql(
        `query ($id: Int) { Character(id: $id) {
          id name { full native alternative } image { large } age gender bloodType
          dateOfBirth { month day } favourites description
          media(sort: POPULARITY_DESC, perPage: 18) { edges {
            characterRole
            voiceActors(sort: [RELEVANCE, ID]) { id name { full } image { large } languageV2 }
            node { ${MEDIA_CARD_FIELDS} }
          } }
        } }`,
        { id },
      )
    ).Character;
  } catch {
    return null;
  }
  if (!c) return null;
  const { facts, bio } = parseCharacterBio(c.description ?? '');
  const dob = c.dateOfBirth;
  return {
    id: c.id,
    name: c.name.full,
    native: c.name.native,
    alternative: (c.name.alternative ?? []).filter(Boolean),
    image: c.image.large,
    age: c.age ? String(c.age).replace(/-$/, '') : null,
    gender: c.gender,
    bloodType: c.bloodType,
    birthday: dob?.month && dob?.day ? `${MONTHS[dob.month - 1]} ${dob.day}` : null,
    favourites: c.favourites ?? 0,
    facts,
    bio,
    appearances: (c.media?.edges ?? []).map((e: any) => ({
      role: e.characterRole ? e.characterRole.charAt(0) + e.characterRole.slice(1).toLowerCase() : '',
      media: toCard(e.node),
      voiceActors: (e.voiceActors ?? []).slice(0, 2).map((v: any) => ({
        id: v.id,
        name: v.name.full,
        image: v.image.large,
        language: v.languageV2,
      })),
    })),
  };
}

export interface StaffPageData {
  id: number;
  name: string;
  native: string | null;
  image: string;
  language: string | null;
  occupations: string[];
  gender: string | null;
  age: number | null;
  birthday: string | null;
  homeTown: string | null;
  yearsActive: string | null;
  favourites: number;
  bio: string;
  characters: { id: number; name: string; image: string; role: string; media: MediaCardData }[];
  roles: { role: string; media: MediaCardData }[];
}

export async function getStaff(id: number): Promise<StaffPageData | null> {
  'use cache';
  cacheLife('hours');
  let s: any;
  try {
    s = (
      await gql(
        `query ($id: Int) { Staff(id: $id) {
          id name { full native } image { large } languageV2 primaryOccupations gender age
          dateOfBirth { year month day } homeTown yearsActive favourites description
          characterMedia(sort: POPULARITY_DESC, perPage: 18) { edges {
            characterRole characters { id name { full } image { large } }
            node { ${MEDIA_CARD_FIELDS} }
          } }
          staffMedia(sort: POPULARITY_DESC, perPage: 18) { edges { staffRole node { ${MEDIA_CARD_FIELDS} } } }
        } }`,
        { id },
      )
    ).Staff;
  } catch {
    return null;
  }
  if (!s) return null;
  const { bio } = parseCharacterBio(s.description ?? '');
  const seen = new Set<number>();
  return {
    id: s.id,
    name: s.name.full,
    native: s.name.native,
    image: s.image.large,
    language: s.languageV2,
    occupations: s.primaryOccupations ?? [],
    gender: s.gender,
    age: s.age,
    birthday: fuzzyDate(s.dateOfBirth),
    homeTown: s.homeTown,
    yearsActive: s.yearsActive?.length ? `${s.yearsActive[0]}–${s.yearsActive[1] ?? 'present'}` : null,
    favourites: s.favourites ?? 0,
    bio,
    characters: (s.characterMedia?.edges ?? [])
      .flatMap((e: any) =>
        (e.characters ?? []).filter(Boolean).map((c: any) => ({
          id: c.id,
          name: c.name.full,
          image: c.image.large,
          role: e.characterRole ? e.characterRole.charAt(0) + e.characterRole.slice(1).toLowerCase() : '',
          media: toCard(e.node),
        })),
      )
      .filter((c: any) => (seen.has(c.id) ? false : (seen.add(c.id), true))),
    roles: (s.staffMedia?.edges ?? []).map((e: any) => ({ role: e.staffRole, media: toCard(e.node) })),
  };
}

export interface StudioPageData {
  id: number;
  name: string;
  isAnimationStudio: boolean;
  favourites: number;
  media: MediaCardData[];
}

export async function getStudio(id: number): Promise<StudioPageData | null> {
  'use cache';
  cacheLife('hours');
  let s: any;
  try {
    s = (
      await gql(
        `query ($id: Int) { Studio(id: $id) {
          id name isAnimationStudio favourites
          media(sort: START_DATE_DESC, isMain: true, perPage: 50) { nodes { ${MEDIA_CARD_FIELDS} } }
        } }`,
        { id },
      )
    ).Studio;
  } catch {
    return null;
  }
  if (!s) return null;
  return {
    id: s.id,
    name: s.name,
    isAnimationStudio: s.isAnimationStudio,
    favourites: s.favourites ?? 0,
    media: (s.media?.nodes ?? []).map(toCard),
  };
}

export interface ReviewPageData extends ReviewSummary {
  body: string;
  createdAt: number;
  media: MediaCardData & { banner: string | null };
}

export async function getReview(id: number): Promise<ReviewPageData | null> {
  'use cache';
  cacheLife('hours');
  let r: any;
  try {
    r = (
      await gql(
        `query ($id: Int) { Review(id: $id) {
          id summary body(asHtml: false) score rating ratingAmount createdAt
          user { name avatar { medium } }
          media { ${MEDIA_CARD_FIELDS} bannerImage }
        } }`,
        { id },
      )
    ).Review;
  } catch {
    return null;
  }
  if (!r) return null;
  return {
    ...mapReview(r),
    body: cleanReviewBody(r.body ?? ''),
    createdAt: r.createdAt,
    media: { ...toCard(r.media), banner: r.media.bannerImage },
  };
}

/** Reviews are user markdown/HTML. Render as plain text paragraphs — never raw HTML. */
function cleanReviewBody(raw: string) {
  return decodeEntities(
    raw
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/img\d*%?\(([^)]+)\)/gi, '') // AniList image embeds
      .replace(/(youtube|webm)\(([^)]+)\)/gi, '')
      .replace(/~!([\s\S]*?)!~/g, '[spoiler hidden]')
      .replace(/<[^>]+>/g, '')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/[_*~#>]{1,3}/g, '')
      .replace(/~~~|~/g, ''),
  )
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// ═════════════════════════════════════════════════════════════════════════════
// Rankings & seasonal lists
// ═════════════════════════════════════════════════════════════════════════════

export const TOP_LISTS = {
  trending: { label: 'Trending now', sort: 'TRENDING_DESC', status: undefined },
  popular: { label: 'All-time popular', sort: 'POPULARITY_DESC', status: undefined },
  rated: { label: 'Top 100 anime', sort: 'SCORE_DESC', status: undefined },
  upcoming: { label: 'Upcoming', sort: 'POPULARITY_DESC', status: 'NOT_YET_RELEASED' },
} as const;
export type TopListKey = keyof typeof TOP_LISTS;

export async function getTopList(key: TopListKey, type: MediaType = 'ANIME'): Promise<MediaCardData[] | null> {
  'use cache';
  cacheLife('hours');
  const list = TOP_LISTS[key];
  const page = (p: number) =>
    gql(
      `query ($page: Int, $sort: [MediaSort], $status: MediaStatus, $type: MediaType) {
        Page(page: $page, perPage: 50) { media(type: $type, sort: $sort, status: $status, isAdult: false) { ${MEDIA_CARD_FIELDS} } }
      }`,
      { page: p, sort: [list.sort], status: list.status, type },
    );
  try {
    const [a, b] = await Promise.all([page(1), page(2)]);
    return [...a.Page.media, ...b.Page.media].map(toCard);
  } catch {
    return null;
  }
}
/* eslint-enable @typescript-eslint/no-explicit-any */
