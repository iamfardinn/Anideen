'use client';

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { Star, ChevronRight, Tv, Calendar, Layers, Sparkles, ArrowUpRight } from 'lucide-react';
import { CoverflowCarousel, type CoverflowSlide } from '@/components/ui/coverflow-carousel';

// ─── Anime Data Types ────────────────────────────────────────────────────────

export interface AnimeItem {
  id: number;
  title: string;
  titleJapanese?: string;
  image: string;
  score: number;
  rank?: number;
  episodes?: number;
  status: string;
  season?: string;
  year?: number;
  genres: string[];
  synopsis?: string;
  format?: string;
}

// ─── Curated Fallback Data (Ensures instantaneous loading & offline resilience) ──

const FALLBACK_ANIME: AnimeItem[] = [
  {
    id: 176496, // AniList ID
    title: 'Solo Leveling: Season 2',
    titleJapanese: '俺だけレベルアップな件',
    image: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800&auto=format&fit=crop&q=80',
    score: 8.7,
    rank: 1,
    episodes: 13,
    status: 'Airing',
    season: 'Winter',
    year: 2026,
    genres: ['Action', 'Fantasy', 'Adventure'],
    format: 'TV',
  },
  {
    id: 127230, // AniList ID
    title: 'Chainsaw Man: Reze Arc',
    titleJapanese: 'チェンソーマン レゼ篇',
    image: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=800&auto=format&fit=crop&q=80',
    score: 8.9,
    rank: 2,
    episodes: 1,
    status: 'Upcoming',
    season: 'Spring',
    year: 2026,
    genres: ['Action', 'Horror', 'Supernatural'],
    format: 'Movie',
  },
  {
    id: 113415, // AniList ID
    title: 'Jujutsu Kaisen: Culling Game',
    titleJapanese: '呪術廻戦 死滅回游',
    image: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800&auto=format&fit=crop&q=80',
    score: 9.1,
    rank: 3,
    episodes: 24,
    status: 'Upcoming',
    season: 'Fall',
    year: 2026,
    genres: ['Action', 'Fantasy', 'Supernatural'],
    format: 'TV',
  },
  {
    id: 154587, // AniList ID
    title: 'Frieren: Beyond Journey\'s End S2',
    titleJapanese: '葬送のフリーレン',
    image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800&auto=format&fit=crop&q=80',
    score: 9.3,
    rank: 4,
    episodes: 28,
    status: 'Announced',
    season: 'Winter',
    year: 2027,
    genres: ['Fantasy', 'Adventure', 'Drama'],
    format: 'TV',
  },
  {
    id: 120377, // AniList ID
    title: 'Cyberpunk: Edgerunners 2',
    titleJapanese: 'サイバーパンク エッジランナーズ',
    image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
    score: 8.6,
    rank: 5,
    episodes: 10,
    status: 'Airing',
    season: 'Fall',
    year: 2026,
    genres: ['Sci-Fi', 'Action', 'Drama'],
    format: 'ONA',
  },
  {
    id: 178788, // AniList ID
    title: 'Demon Slayer: Infinity Castle',
    titleJapanese: '鬼滅の刃 無限城編',
    image: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=800&auto=format&fit=crop&q=80',
    score: 9.0,
    rank: 6,
    episodes: 1,
    status: 'Upcoming',
    season: 'Summer',
    year: 2026,
    genres: ['Action', 'Fantasy', 'Historical'],
    format: 'Movie',
  },
  {
    id: 137822, // AniList ID
    title: 'Blue Lock: U-20 World Cup',
    titleJapanese: 'ブルーロック',
    image: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&auto=format&fit=crop&q=80',
    score: 8.4,
    rank: 7,
    episodes: 14,
    status: 'Airing',
    season: 'Fall',
    year: 2026,
    genres: ['Sports', 'Action', 'Drama'],
    format: 'TV',
  },
];

const GENRE_TABS = ['All', 'Action', 'Fantasy', 'Sci-Fi', 'Horror', 'Sports', 'Drama'];

function StatChip({ icon: Icon, value }: { icon: React.ElementType; value: string }) {
  return (
    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/[0.08]">
      <Icon className="w-3 h-3 text-white/50" />
      <span className="text-[11px] font-mono text-white/70 tracking-wider">{value}</span>
    </div>
  );
}

export function FeaturedAnimeSection() {
  const [animeList, setAnimeList] = useState<AnimeItem[]>(FALLBACK_ANIME);
  const [activeGenre, setActiveGenre] = useState('All');
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [apiSource, setApiSource] = useState<'live' | 'fallback'>('fallback');

  // Fetch live anime data using AniList GraphQL API
  useEffect(() => {
    let isCancelled = false;

    async function fetchLiveAnime() {
      try {
        setLoading(true);
        const query = `
          query {
            Page(page: 1, perPage: 20) {
              media(sort: TRENDING_DESC, type: ANIME, isAdult: false) {
                id
                title {
                  romaji
                  english
                  native
                }
                coverImage {
                  extraLarge
                  large
                }
                averageScore
                episodes
                status
                season
                seasonYear
                genres
                description
                format
              }
            }
          }
        `;

        const res = await fetch('https://graphql.anilist.co', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
          body: JSON.stringify({ query }),
        });

        if (!res.ok) throw new Error(`API responded with ${res.status}`);
        const data = await res.json();
        const media = data?.data?.Page?.media;

        if (Array.isArray(media) && media.length > 0 && !isCancelled) {
          const parsed: AnimeItem[] = media.map((item: any, i: number) => ({
            id: item.id,
            title: item.title.english || item.title.romaji || 'Unknown Title',
            titleJapanese: item.title.native || item.title.romaji,
            image: item.coverImage.extraLarge || item.coverImage.large,
            score: item.averageScore ? Number((item.averageScore / 10).toFixed(1)) : 8.0,
            rank: i + 1,
            episodes: item.episodes ?? undefined,
            status: item.status === 'RELEASING' ? 'Airing' : item.status === 'FINISHED' ? 'Completed' : 'Upcoming',
            season: item.season ? item.season.charAt(0) + item.season.slice(1).toLowerCase() : undefined,
            year: item.seasonYear ?? 2026,
            genres: item.genres || ['Action'],
            format: item.format || 'TV',
          }));

          setAnimeList(parsed);
          setApiSource('live');
        }
      } catch (err) {
        console.warn('Live API fetch fallback activated:', err);
        // Fallback data is already loaded in initial state!
      } finally {
        if (!isCancelled) setLoading(false);
      }
    }

    fetchLiveAnime();
    return () => {
      isCancelled = true;
    };
  }, []);

  // Filter list by active genre
  const filtered = useMemo(() => {
    if (activeGenre === 'All') return animeList;
    return animeList.filter((a) =>
      a.genres.some((g) => g.toLowerCase().includes(activeGenre.toLowerCase()))
    );
  }, [animeList, activeGenre]);

  // Active highlighted anime
  const activeAnime = filtered[activeIndex] || filtered[0] || null;

  const handleSlideChange = useCallback((index: number) => {
    setActiveIndex(index);
  }, []);

  // Map anime items to Coverflow slides
  const slides: CoverflowSlide[] = useMemo(() => {
    return filtered.map((anime) => ({
      src: anime.image,
      alt: anime.title,
      title: anime.title,
      subtitle: anime.season ? `${anime.season} ${anime.year ?? ''}` : (anime.year?.toString() ?? ''),
      meta: [
        { label: 'Score', value: anime.score.toString() },
        { label: 'Format', value: anime.format ?? 'TV' },
        { label: 'Status', value: anime.status },
      ],
    }));
  }, [filtered]);

  return (
    <section
      id="trending"
      className="relative w-full bg-[#07080B] overflow-hidden"
      aria-labelledby="featured-section-title"
    >
      {/* Ambient top glow bleed */}
      <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-[#07080B] to-transparent pointer-events-none z-10" />

      {/* Background radial glow */}
      <div
        className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[500px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(230,57,70,0.06) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-20 max-w-[1400px] mx-auto px-6 sm:px-12 pt-24 pb-20">
        {/* ── Section Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <p className="text-[10px] font-mono tracking-[0.4em] uppercase text-[#E63946]">
                アニディン • Trending Now
              </p>
              {apiSource === 'live' && (
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[9px] font-mono text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Live API
                </span>
              )}
            </div>
            <h2
              id="featured-section-title"
              className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-[1.05]"
              style={{ fontFamily: 'var(--font-syne, sans-serif)' }}
            >
              This Season&apos;s Best
            </h2>
            <p className="text-[11px] font-mono tracking-[0.2em] uppercase text-white/55">
              Live Anime Index • Real-Time Rankings
            </p>
          </div>

          {/* View all link */}
          <Link
            href="/search/anime"
            className="group flex items-center gap-2 text-[11px] font-mono tracking-widest uppercase text-white/65 hover:text-white transition-colors duration-300 shrink-0"
          >
            Explore Catalog
            <ChevronRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>

        {/* ── Genre Filter Pills ── */}
        <div className="flex items-center gap-2 flex-wrap mb-6" role="tablist" aria-label="Filter by genre">
          {GENRE_TABS.map((genre) => {
            const isActive = activeGenre === genre;
            return (
              <button
                key={genre}
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setActiveGenre(genre);
                  setActiveIndex(0);
                }}
                className="relative px-4 py-1.5 rounded-full text-[10px] font-mono tracking-[0.2em] uppercase transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
                style={{
                  color: isActive ? '#fff' : 'rgba(255,255,255,0.6)',
                  backgroundColor: isActive ? 'rgba(230,57,70,0.18)' : 'rgba(255,255,255,0.04)',
                  borderWidth: '1px',
                  borderStyle: 'solid',
                  borderColor: isActive ? 'rgba(230,57,70,0.5)' : 'rgba(255,255,255,0.08)',
                }}
              >
                {genre}
              </button>
            );
          })}
        </div>

        {/* ── Coverflow Carousel ── */}
        {filtered.length === 0 ? (
          <div className="flex items-center justify-center py-24">
            <p className="text-white/30 text-[11px] font-mono tracking-widest uppercase">
              No titles found for &ldquo;{activeGenre}&rdquo;
            </p>
          </div>
        ) : (
          <>
            <div className="relative">
              <CoverflowCarousel
                // Remount when the list changes so the centred card and the
                // info panel below always point at the same title
                key={`${apiSource}-${activeGenre}`}
                slides={slides}
                cardWidth="clamp(160px, 18vw, 240px)"
                rotate={40}
                depth={0.5}
                perspective={3}
                falloff={0.55}
                fade={0.12}
                gap={0.08}
                loop
                showNavigation
                label="Featured anime carousel"
                onSlideChange={handleSlideChange}
                cardClassName="ring-0 hover:ring-1 hover:ring-white/30 transition-shadow duration-300 shadow-2xl"
              />
            </div>

            {/* ── Active Anime Dynamic Info Panel ── */}
            {activeAnime && (
              <div
                key={activeAnime.id}
                className="mt-6 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-6 px-5 sm:px-8 py-6 rounded-2xl bg-white/[0.02] border border-white/[0.06] backdrop-blur-sm transition-all duration-500"
              >
                {/* Left: title block */}
                <div className="flex flex-col gap-2 flex-1 min-w-0 w-full">
                  {/* Rank badge */}
                  {activeAnime.rank && (
                    <span className="flex items-center gap-1.5 text-[10px] font-mono tracking-[0.3em] uppercase text-[#E63946]">
                      <Sparkles className="w-2.5 h-2.5" />
                      #{activeAnime.rank} Trending Globally
                    </span>
                  )}

                  {/* Title */}
                  <h3
                    className="text-xl sm:text-2xl md:text-3xl font-bold text-white tracking-tight truncate"
                    style={{ fontFamily: 'var(--font-syne, sans-serif)' }}
                  >
                    {activeAnime.title}
                  </h3>

                  {/* Japanese title */}
                  {activeAnime.titleJapanese && (
                    <p
                      className="text-xs text-white/50 tracking-wide truncate"
                      style={{ fontFamily: 'var(--font-noto-jp, sans-serif)' }}
                    >
                      {activeAnime.titleJapanese}
                    </p>
                  )}

                  {/* Genre tags */}
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {activeAnime.genres.slice(0, 4).map((g) => (
                      <span
                        key={g}
                        className="text-[10px] font-mono tracking-[0.15em] uppercase px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/[0.08] text-white/70"
                      >
                        {g}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Right: stat chips + CTA */}
                <div className="flex items-center gap-4 flex-wrap lg:shrink-0">
                  <div className="flex flex-wrap gap-2">
                    {activeAnime.score > 0 && (
                      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E63946]/10 border border-[#E63946]/30">
                        <Star className="w-3.5 h-3.5 text-[#E63946]" fill="#E63946" />
                        <span className="text-[12px] font-mono font-bold text-white tracking-wider">
                          {activeAnime.score.toFixed(1)}
                        </span>
                      </div>
                    )}
                    <StatChip icon={Tv} value={activeAnime.episodes ? `${activeAnime.episodes} eps` : 'Ongoing'} />
                    <StatChip icon={Layers} value={activeAnime.format ?? 'TV'} />
                    {activeAnime.season && activeAnime.year && (
                      <StatChip
                        icon={Calendar}
                        value={`${activeAnime.season.slice(0, 3).toUpperCase()} ${activeAnime.year}`}
                      />
                    )}
                  </div>

                  {/* CTA → per-series detail page */}
                  <Link
                    href={`/anime/${activeAnime.id}`}
                    className="group flex items-center gap-2 px-6 py-3 rounded-full bg-[#E63946] hover:bg-[#c8303c] text-white text-[11px] font-mono tracking-[0.2em] uppercase transition-all duration-300 shrink-0 shadow-lg shadow-[#E63946]/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E63946]/60"
                    aria-label={`Open ${activeAnime.title}`}
                  >
                    View series
                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
