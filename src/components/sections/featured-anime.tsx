'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Star, Play, ChevronRight, Tv, Calendar, Layers } from 'lucide-react';
import { CoverflowCarousel, type CoverflowSlide } from '@/components/ui/coverflow-carousel';

// ─── Jikan API types ─────────────────────────────────────────────────────────

interface JikanGenre {
  mal_id: number;
  name: string;
}

interface JikanAnime {
  mal_id: number;
  title: string;
  title_japanese: string;
  images: {
    jpg: { image_url: string; large_image_url: string };
    webp: { image_url: string; large_image_url: string };
  };
  score: number | null;
  rank: number | null;
  episodes: number | null;
  status: string;
  year: number | null;
  season: string | null;
  genres: JikanGenre[];
  synopsis: string | null;
  type: string | null;
}

interface JikanResponse {
  data: JikanAnime[];
}

// ─── Genre filter tabs ────────────────────────────────────────────────────────

const GENRE_TABS = ['All', 'Action', 'Fantasy', 'Romance', 'Sci-Fi', 'Horror', 'Sports'];

// ─── Skeleton card ────────────────────────────────────────────────────────────

function SkeletonCard() {
  return (
    <div className="flex flex-col gap-2 items-center animate-pulse">
      <div className="w-[160px] aspect-[2/3] rounded-xl bg-white/[0.06]" />
    </div>
  );
}

// ─── Stat chip ────────────────────────────────────────────────────────────────

function StatChip({ icon: Icon, value }: { icon: React.ElementType; value: string }) {
  return (
    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/[0.08]">
      <Icon className="w-3 h-3 text-white/40" />
      <span className="text-[11px] font-mono text-white/60 tracking-wider">{value}</span>
    </div>
  );
}

// ─── Main Section ─────────────────────────────────────────────────────────────

export function FeaturedAnimeSection() {
  const [animeList, setAnimeList]     = useState<JikanAnime[]>([]);
  const [filtered, setFiltered]       = useState<JikanAnime[]>([]);
  const [activeGenre, setActiveGenre] = useState('All');
  const [activeAnime, setActiveAnime] = useState<JikanAnime | null>(null);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState(false);

  // Fetch top airing anime from Jikan
  useEffect(() => {
    const controller = new AbortController();

    async function fetchAnime() {
      try {
        setLoading(true);
        setError(false);
        const res  = await fetch(
          'https://api.jikan.moe/v4/top/anime?filter=airing&limit=20',
          { signal: controller.signal }
        );
        if (!res.ok) throw new Error('Jikan API error');
        const json: JikanResponse = await res.json();
        setAnimeList(json.data);
        setFiltered(json.data);
        setActiveAnime(json.data[0] ?? null);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') setError(true);
      } finally {
        setLoading(false);
      }
    }

    fetchAnime();
    return () => controller.abort();
  }, []);

  // Filter by genre
  useEffect(() => {
    if (activeGenre === 'All') {
      setFiltered(animeList);
    } else {
      setFiltered(
        animeList.filter((a) =>
          a.genres.some((g) =>
            g.name.toLowerCase().includes(activeGenre.toLowerCase())
          )
        )
      );
    }
  }, [activeGenre, animeList]);

  // Sync active anime with carousel
  const handleSlideChange = useCallback(
    (index: number) => {
      setActiveAnime(filtered[index] ?? null);
    },
    [filtered]
  );

  // Map JikanAnime → CoverflowSlide
  const slides: CoverflowSlide[] = filtered.map((anime) => ({
    src:   anime.images.webp.large_image_url || anime.images.jpg.large_image_url,
    alt:   anime.title,
    title: anime.title,
    subtitle: anime.season
      ? `${anime.season.charAt(0).toUpperCase() + anime.season.slice(1)} ${anime.year ?? ''}`
      : (anime.year?.toString() ?? ''),
    meta: [
      { label: 'Score',    value: anime.score?.toFixed(1) ?? 'N/A'     },
      { label: 'Episodes', value: anime.episodes?.toString() ?? '?'     },
      { label: 'Status',   value: anime.status ?? 'Unknown'             },
    ],
  }));

  return (
    <section
      className="relative w-full bg-[#07080B] overflow-hidden"
      aria-labelledby="featured-section-title"
    >
      {/* Ambient top glow bleed from parallax above */}
      <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-[#07080B] to-transparent pointer-events-none z-10" />

      {/* Background ambient orb */}
      <div
        className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[500px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(230,57,70,0.04) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-20 max-w-[1400px] mx-auto px-6 sm:px-12 pt-24 pb-20">

        {/* ── Section Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
          <div className="flex flex-col gap-3">
            <p className="text-[9px] font-mono tracking-[0.4em] uppercase text-[#E63946]/70">
              アニディン  •  Trending Now
            </p>
            <h2
              id="featured-section-title"
              className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-[1.05]"
              style={{ fontFamily: 'var(--font-syne, sans-serif)' }}
            >
              This Season&apos;s Best
            </h2>
            <p className="text-[11px] font-mono tracking-[0.2em] uppercase text-white/30">
              Currently airing  •  Live rankings
            </p>
          </div>

          {/* View all link */}
          <a
            href="#"
            className="group flex items-center gap-2 text-[11px] font-mono tracking-widest uppercase text-white/40 hover:text-white transition-colors duration-300 shrink-0"
          >
            View All
            <ChevronRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
          </a>
        </div>

        {/* ── Genre Filter Pills ── */}
        <div className="flex items-center gap-2 flex-wrap mb-10" role="tablist" aria-label="Filter by genre">
          {GENRE_TABS.map((genre) => {
            const isActive = activeGenre === genre;
            return (
              <button
                key={genre}
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveGenre(genre)}
                className="relative px-4 py-1.5 rounded-full text-[10px] font-mono tracking-[0.2em] uppercase transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
                style={{
                  color:           isActive ? '#fff'                  : 'rgba(255,255,255,0.35)',
                  backgroundColor: isActive ? 'rgba(230,57,70,0.18)' : 'rgba(255,255,255,0.04)',
                  borderWidth:     '1px',
                  borderStyle:     'solid',
                  borderColor:     isActive ? 'rgba(230,57,70,0.5)'  : 'rgba(255,255,255,0.07)',
                }}
              >
                {genre}
              </button>
            );
          })}
        </div>

        {/* ── Carousel or States ── */}
        {loading ? (
          <div className="flex items-center justify-center gap-6 py-16">
            {Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <p className="text-white/30 text-sm font-mono tracking-widest uppercase">Failed to load</p>
            <p className="text-white/15 text-[11px] font-mono">Jikan API unreachable — check connection</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex items-center justify-center py-24">
            <p className="text-white/25 text-[11px] font-mono tracking-widest uppercase">
              No titles found for &ldquo;{activeGenre}&rdquo;
            </p>
          </div>
        ) : (
          <>
            <CoverflowCarousel
              slides={slides}
              cardWidth="clamp(130px, 16vw, 220px)"
              rotate={42}
              depth={0.55}
              perspective={3.2}
              falloff={0.54}
              fade={0.12}
              gap={0.08}
              loop
              showNavigation
              label="Featured anime carousel"
              onSlideChange={handleSlideChange}
              cardClassName="ring-0 hover:ring-1 hover:ring-white/20 transition-all duration-300"
            />

            {/* ── Active Anime Info Panel ── */}
            {activeAnime && (
              <div
                key={activeAnime.mal_id}
                className="mt-8 flex flex-col sm:flex-row items-start sm:items-center gap-6 px-2 animate-in fade-in slide-in-from-bottom-2 duration-500"
              >
                {/* Left: title block */}
                <div className="flex flex-col gap-2 flex-1 min-w-0">
                  {/* Rank badge */}
                  {activeAnime.rank && (
                    <span className="text-[9px] font-mono tracking-[0.3em] uppercase text-[#E63946]/70">
                      #{activeAnime.rank} ranked globally
                    </span>
                  )}

                  {/* Title */}
                  <h3
                    className="text-lg sm:text-xl md:text-2xl font-bold text-white tracking-tight truncate"
                    style={{ fontFamily: 'var(--font-syne, sans-serif)' }}
                  >
                    {activeAnime.title}
                  </h3>

                  {/* Japanese title */}
                  {activeAnime.title_japanese && (
                    <p
                      className="text-[11px] text-white/35 tracking-widest font-mono truncate"
                      style={{ fontFamily: 'var(--font-noto-jp, sans-serif)' }}
                    >
                      {activeAnime.title_japanese}
                    </p>
                  )}

                  {/* Genre tags */}
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {activeAnime.genres.slice(0, 4).map((g) => (
                      <span
                        key={g.mal_id}
                        className="text-[9px] font-mono tracking-[0.15em] uppercase px-2 py-0.5 rounded-full bg-white/[0.05] border border-white/[0.07] text-white/45"
                      >
                        {g.name}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Right: stat chips */}
                <div className="flex flex-wrap gap-2 shrink-0">
                  {activeAnime.score && (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E63946]/10 border border-[#E63946]/25">
                      <Star className="w-3 h-3 text-[#E63946]" fill="#E63946" />
                      <span className="text-[11px] font-mono text-white/80 tracking-wider">
                        {activeAnime.score.toFixed(1)}
                      </span>
                    </div>
                  )}
                  <StatChip icon={Tv}       value={activeAnime.episodes ? `${activeAnime.episodes} eps` : '? eps'} />
                  <StatChip icon={Layers}   value={activeAnime.type ?? 'TV'} />
                  {activeAnime.season && activeAnime.year && (
                    <StatChip
                      icon={Calendar}
                      value={`${activeAnime.season.slice(0,3).toUpperCase()} ${activeAnime.year}`}
                    />
                  )}
                </div>

                {/* CTA */}
                <button
                  className="group flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E63946] hover:bg-[#c8303c] text-white text-[11px] font-mono tracking-[0.2em] uppercase transition-all duration-300 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E63946]/60"
                  aria-label={`Watch ${activeAnime.title}`}
                >
                  <Play className="w-3 h-3 fill-white" />
                  Watch Now
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
