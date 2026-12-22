'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Play, Star, Clock, ChevronRight, Flame, Sparkles } from 'lucide-react';

// AniList query for new / seasonal releases
const ANILIST_QUERY = `
  query($season: MediaSeason, $year: Int) {
    seasonal: Page(perPage: 6) {
      media(
        season: $season
        seasonYear: $year
        type: ANIME
        sort: POPULARITY_DESC
        isAdult: false
      ) {
        id
        title { english romaji native }
        coverImage { extraLarge large }
        bannerImage
        averageScore
        episodes
        status
        genres
        description
        format
        season
        seasonYear
        nextAiringEpisode { episode timeUntilAiring }
      }
    }
    topAll: Page(perPage: 5) {
      media(type: ANIME, sort: SCORE_DESC, isAdult: false, status: FINISHED) {
        id
        title { english romaji }
        coverImage { extraLarge }
        averageScore
        genres
        format
        episodes
      }
    }
  }
`;

interface AniMedia {
  id: number;
  title: { english: string | null; romaji: string; native?: string };
  coverImage: { extraLarge: string; large?: string };
  bannerImage?: string;
  averageScore: number;
  episodes?: number;
  status: string;
  genres: string[];
  description?: string;
  format: string;
  season?: string;
  seasonYear?: number;
  nextAiringEpisode?: { episode: number; timeUntilAiring: number };
}

function getSeasonNow(): { season: string; year: number } {
  const month = new Date().getMonth() + 1;
  const year  = new Date().getFullYear();
  const season =
    month <= 3  ? 'WINTER' :
    month <= 6  ? 'SPRING' :
    month <= 9  ? 'SUMMER' : 'FALL';
  return { season, year };
}

function timeUntilString(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const d = Math.floor(h / 24);
  if (d > 0) return `${d}d ${h % 24}h`;
  return `${h}h`;
}

function AnimeCard({ anime, featured = false }: { anime: AniMedia; featured?: boolean }) {
  const title    = anime.title.english || anime.title.romaji;
  const score    = anime.averageScore ? (anime.averageScore / 10).toFixed(1) : null;
  const topGenre = anime.genres[0] ?? '';

  if (featured) {
    return (
      <div
        // Fixed min-height on phones so the title + buttons never overflow the card
        className="group relative rounded-3xl overflow-hidden cursor-pointer min-h-[420px] sm:min-h-0 sm:aspect-video lg:aspect-auto lg:h-full lg:min-h-[480px]"
      >
        {/* Banner / cover */}
        <img
          src={anime.bannerImage || anime.coverImage.extraLarge}
          alt={title}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-transparent" />

        {/* Live badge */}
        {anime.nextAiringEpisode && (
          <div className="absolute top-4 left-4 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E63946]/90 text-white text-[10px] font-mono tracking-[0.2em] uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            EP {anime.nextAiringEpisode.episode} • IN {timeUntilString(anime.nextAiringEpisode.timeUntilAiring)}
          </div>
        )}

        {/* Content */}
        <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-mono tracking-[0.3em] uppercase text-[#E63946]">
              {[anime.season && `${anime.season} ${anime.seasonYear ?? ''}`, anime.format].filter(Boolean).join(' • ')}
            </span>
            <h3
              className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight line-clamp-2 max-w-2xl"
              style={{ fontFamily: 'var(--font-syne, sans-serif)' }}
            >
              <Link
                href={`/anime/${anime.id}`}
                className="after:absolute after:inset-0 after:content-[''] focus:outline-none focus-visible:underline"
              >
                {title}
              </Link>
            </h3>
            <div className="flex items-center gap-3 mt-1">
              {score && (
                <span className="flex items-center gap-1 text-[11px] font-mono text-white/70">
                  <Star className="w-3 h-3 text-[#F4A942] fill-[#F4A942]" />
                  {score}
                </span>
              )}
              <span className="text-[11px] font-mono text-white/60">{topGenre}</span>
              {anime.episodes ? (
                <span className="flex items-center gap-1 text-[11px] font-mono text-white/60">
                  <Clock className="w-3 h-3" />
                  {anime.episodes} eps
                </span>
              ) : null}
            </div>
          </div>
          <div className="relative z-10 flex flex-wrap items-center gap-3 mt-4">
            <button className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E63946] hover:bg-[#c8303c] text-white text-[11px] font-mono tracking-[0.2em] uppercase transition-all duration-200 shadow-lg shadow-[#E63946]/25 cursor-pointer">
              <Play className="w-3 h-3 fill-white" />
              Watch Now
            </button>
            <button className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-white/80 text-[11px] font-mono tracking-[0.2em] uppercase transition-all duration-200 cursor-pointer backdrop-blur-sm border border-white/[0.08]">
              + My List
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Small card
  return (
    <Link
      href={`/anime/${anime.id}`}
      className="group relative flex gap-4 items-start p-4 rounded-2xl border border-white/[0.05] bg-white/[0.02] hover:bg-white/[0.05] hover:border-white/[0.10] transition-all duration-300"
    >
      {/* Poster */}
      <div className="relative shrink-0 w-16 aspect-[2/3] rounded-xl overflow-hidden">
        <img
          src={anime.coverImage.extraLarge}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
      </div>
      {/* Info */}
      <div className="flex flex-col gap-1.5 min-w-0 flex-1 py-0.5 pr-10">
        <h4
          className="text-sm font-bold text-white truncate leading-snug"
          style={{ fontFamily: 'var(--font-syne, sans-serif)' }}
        >
          {title}
        </h4>
        <p className="text-[10px] font-mono text-white/55 truncate">{anime.genres.slice(0, 2).join(' • ')}</p>
        <div className="flex items-center gap-2 mt-auto">
          {score && (
            <span className="flex items-center gap-1 text-[10px] font-mono text-[#F4A942]">
              <Star className="w-2.5 h-2.5 fill-[#F4A942]" />
              {score}
            </span>
          )}
          <span className="text-[10px] font-mono text-white/45">{anime.format}</span>
        </div>
      </div>
      {/* Play button (on hover) */}
      <span
        aria-hidden="true"
        className="absolute right-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#E63946] flex items-center justify-center opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-300"
      >
        <Play className="w-3 h-3 fill-white" />
      </span>
    </Link>
  );
}

// Fallback seasonal anime
const FALLBACK_SEASONAL: AniMedia[] = [
  { id: 176496, title: { english: 'Solo Leveling S2', romaji: 'Solo Leveling S2' }, coverImage: { extraLarge: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800&auto=format&fit=crop&q=80' }, bannerImage: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=1200&auto=format&fit=crop&q=80', averageScore: 87, episodes: 13, status: 'RELEASING', genres: ['Action', 'Fantasy'], format: 'TV', season: 'FALL', seasonYear: 2026, nextAiringEpisode: { episode: 8, timeUntilAiring: 172800 } },
  { id: 120377, title: { english: 'Cyberpunk: Edgerunners 2', romaji: 'Cyberpunk: Edgerunners 2' }, coverImage: { extraLarge: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80' }, averageScore: 86, episodes: 10, status: 'FINISHED', genres: ['Sci-Fi', 'Action', 'Drama'], format: 'ONA', season: 'FALL', seasonYear: 2026 },
  { id: 154587, title: { english: 'Frieren Season 2', romaji: 'Frieren S2' }, coverImage: { extraLarge: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800&auto=format&fit=crop&q=80' }, averageScore: 93, episodes: 28, status: 'RELEASING', genres: ['Fantasy', 'Adventure', 'Drama'], format: 'TV', season: 'WINTER', seasonYear: 2027 },
  { id: 137822, title: { english: 'Blue Lock Part 3', romaji: 'Blue Lock Part 3' }, coverImage: { extraLarge: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&auto=format&fit=crop&q=80' }, averageScore: 84, episodes: 14, status: 'RELEASING', genres: ['Sports', 'Action'], format: 'TV', season: 'FALL', seasonYear: 2026 },
  { id: 127230, title: { english: 'Chainsaw Man Movie', romaji: 'Chainsaw Man Movie' }, coverImage: { extraLarge: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=800&auto=format&fit=crop&q=80' }, averageScore: 89, episodes: 1, status: 'RELEASING', genres: ['Action', 'Horror'], format: 'Movie', season: 'FALL', seasonYear: 2026 },
  { id: 178788, title: { english: 'Demon Slayer: Infinity Castle', romaji: 'Kimetsu no Yaiba' }, coverImage: { extraLarge: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=800&auto=format&fit=crop&q=80' }, averageScore: 90, episodes: 1, status: 'RELEASING', genres: ['Action', 'Fantasy'], format: 'Movie', season: 'SUMMER', seasonYear: 2026 },
];

const FALLBACK_TOP: AniMedia[] = [
  { id: 5114, title: { english: 'Fullmetal Alchemist: Brotherhood', romaji: 'FMA: Brotherhood' }, coverImage: { extraLarge: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=400&auto=format&fit=crop&q=80' }, averageScore: 95, episodes: 64, status: 'FINISHED', genres: ['Action', 'Fantasy'], format: 'TV' },
  { id: 9253, title: { english: 'Steins;Gate', romaji: 'Steins;Gate' }, coverImage: { extraLarge: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&auto=format&fit=crop&q=80' }, averageScore: 94, episodes: 24, status: 'FINISHED', genres: ['Sci-Fi', 'Thriller'], format: 'TV' },
  { id: 11061, title: { english: 'Hunter x Hunter (2011)', romaji: 'HxH 2011' }, coverImage: { extraLarge: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=400&auto=format&fit=crop&q=80' }, averageScore: 93, episodes: 148, status: 'FINISHED', genres: ['Action', 'Adventure'], format: 'TV' },
  { id: 101348, title: { english: 'Vinland Saga', romaji: 'Vinland Saga' }, coverImage: { extraLarge: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=400&auto=format&fit=crop&q=80' }, averageScore: 90, episodes: 24, status: 'FINISHED', genres: ['Action', 'Historical'], format: 'TV' },
  { id: 30, title: { english: 'Neon Genesis Evangelion', romaji: 'Evangelion' }, coverImage: { extraLarge: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=400&auto=format&fit=crop&q=80' }, averageScore: 89, episodes: 26, status: 'FINISHED', genres: ['Sci-Fi', 'Drama', 'Mecha'], format: 'TV' },
];

export function NewReleasesSection() {
  const [seasonal, setSeasonal] = useState<AniMedia[]>(FALLBACK_SEASONAL);
  const [topAll,   setTopAll]   = useState<AniMedia[]>(FALLBACK_TOP);
  const [apiLive,  setApiLive]  = useState(false);

  useEffect(() => {
    let cancelled = false;
    const { season, year } = getSeasonNow();

    async function fetch_() {
      try {
        const res = await fetch('https://graphql.anilist.co', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ query: ANILIST_QUERY, variables: { season, year } }),
        });
        if (!res.ok) throw new Error('API fail');
        const data = await res.json();
        if (cancelled) return;
        const s: AniMedia[] = data?.data?.seasonal?.media ?? [];
        const t: AniMedia[] = data?.data?.topAll?.media ?? [];
        if (s.length) { setSeasonal(s); setApiLive(true); }
        if (t.length) setTopAll(t);
      } catch {
        // fallback already set
      }
    }

    fetch_();
    return () => { cancelled = true; };
  }, []);

  const [featured, ...rest] = seasonal;

  return (
    <section id="new" className="relative w-full bg-[#07080B] py-24 overflow-hidden">
      {/* Top separator */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />

      {/* Background glow */}
      <div
        className="absolute top-1/4 right-0 w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(ellipse, rgba(0,212,255,0.04) 0%, transparent 65%)' }}
      />

      <div className="relative z-10 max-w-[1400px] mx-auto px-6 sm:px-12">

        {/* ── Section header ── */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <p className="text-[10px] font-mono tracking-[0.4em] uppercase text-[#00D4FF]">
                アニディン • This Season
              </p>
              {apiLive && (
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[9px] font-mono text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Live
                </span>
              )}
            </div>
            <h2
              className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-[1.05]"
              style={{ fontFamily: 'var(--font-syne, sans-serif)' }}
            >
              New Releases
            </h2>
            <p className="text-[11px] font-mono tracking-[0.2em] uppercase text-white/55">
              Currently airing  •  Seasonal picks
            </p>
          </div>
          <Link href="/schedule" className="group flex items-center gap-2 text-[11px] font-mono tracking-widest uppercase text-white/65 hover:text-white transition-colors duration-300 shrink-0">
            Full Schedule
            <ChevronRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>

        {/* ── Main layout: featured + sidebar ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Featured big card */}
          <div className="lg:col-span-2">
            {featured && <AnimeCard anime={featured} featured />}
          </div>

          {/* Sidebar list */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 content-start gap-3">
            <div className="col-span-full flex items-center gap-2 mt-2 lg:mt-0 mb-1">
              <Flame className="w-3.5 h-3.5 text-[#E63946]" />
              <span className="text-[10px] font-mono tracking-[0.3em] uppercase text-white/55">Also Airing</span>
            </div>
            {rest.slice(0, 5).map((anime) => (
              <AnimeCard key={anime.id} anime={anime} />
            ))}
          </div>
        </div>

        {/* ── All-time top section ── */}
        <div className="mt-20">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-[#F4A942]" />
                <p className="text-[10px] font-mono tracking-[0.4em] uppercase text-[#F4A942]">Hall of Fame</p>
              </div>
              <h3
                className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight"
                style={{ fontFamily: 'var(--font-syne, sans-serif)' }}
              >
                All-Time Greatest
              </h3>
            </div>
            <Link href="/top/rated" className="text-[11px] font-mono tracking-widest uppercase text-white/65 hover:text-white transition-colors">
              Full Rankings →
            </Link>
          </div>

          <div className="flex flex-col gap-2">
            {topAll.map((anime, i) => {
              const title = anime.title.english || anime.title.romaji;
              const score = anime.averageScore ? (anime.averageScore / 10).toFixed(1) : 'N/A';
              return (
                <Link
                  key={anime.id}
                  href={`/anime/${anime.id}`}
                  className="group flex items-center gap-3 sm:gap-5 px-4 sm:px-5 py-4 rounded-2xl border border-white/[0.04] bg-white/[0.02] hover:bg-white/[0.05] hover:border-white/[0.09] transition-all duration-300"
                >
                  {/* Rank */}
                  <span
                    className="text-xl sm:text-2xl font-black text-white/25 group-hover:text-[#F4A942] transition-colors shrink-0 w-7 sm:w-8 text-right tabular-nums"
                    style={{ fontFamily: 'var(--font-syne, sans-serif)' }}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>

                  {/* Poster */}
                  <div className="w-10 h-14 rounded-lg overflow-hidden shrink-0">
                    <img src={anime.coverImage.extraLarge} alt={title} className="w-full h-full object-cover" />
                  </div>

                  {/* Info */}
                  <div className="flex flex-col gap-1 min-w-0 flex-1">
                    <h4 className="text-sm font-bold text-white truncate" style={{ fontFamily: 'var(--font-syne, sans-serif)' }}>
                      {title}
                    </h4>
                    <p className="text-[10px] font-mono text-white/55 truncate">
                      {[anime.genres.slice(0, 2).join(' • '), anime.episodes ? `${anime.episodes} eps` : null]
                        .filter(Boolean)
                        .join('  •  ')}
                    </p>
                  </div>

                  {/* Score */}
                  <div className="flex items-center gap-1.5 shrink-0 px-3 py-1.5 rounded-full bg-[#F4A942]/10 border border-[#F4A942]/25">
                    <Star className="w-3 h-3 text-[#F4A942] fill-[#F4A942]" />
                    <span className="text-[12px] font-mono font-bold text-white">{score}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
