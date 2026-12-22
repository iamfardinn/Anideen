import Link from 'next/link';
import { ArrowUpRight, Play, ChevronLeft } from 'lucide-react';
import type { AnimeDetail } from '@/lib/anilist';
import type { SeriesArt } from '@/data/anime-art';
import { MangaTexture } from './manga-texture';
import { ListEditor } from '@/components/kit/list-editor';

/** Headline size steps down for long titles so it never takes over the panel */
function titleSize(title: string) {
  const n = title.length;
  if (n <= 12) return 'text-[clamp(3.5rem,9vw,8.5rem)]';
  if (n <= 22) return 'text-[clamp(3rem,7vw,6.5rem)]';
  if (n <= 40) return 'text-[clamp(2.5rem,5.2vw,5rem)]';
  return 'text-[clamp(2.1rem,4vw,3.75rem)]';
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="font-[family-name:var(--font-anton)] text-2xl sm:text-3xl uppercase leading-none text-[#14151a]">
        {value}
      </span>
      <span className="flex flex-col text-[9px] font-mono font-semibold uppercase leading-[1.15] tracking-[0.12em] text-[var(--accent-ink)]">
        {label.split(' ').map((w) => (
          <span key={w}>{w}</span>
        ))}
      </span>
    </div>
  );
}

export function AnimeHero({
  anime,
  art,
  watchUrl,
}: {
  anime: AnimeDetail;
  art?: SeriesArt;
  /** First official streaming/reading link, if AniList knows one */
  watchUrl?: string | null;
}) {
  const isManga = anime.type === 'MANGA';
  const words = anime.title.split(' ');
  const lastWord = words.pop();
  const watermark = (anime.romaji.split(/[:\s]/)[0] || anime.title).replace(/[^\p{L}\p{N}!]/gu, '');
  const heroImg = art?.hero;

  const stats = [
    !isManga && anime.episodes && { label: 'Episodes', value: String(anime.episodes) },
    !isManga && anime.duration && { label: 'Min per ep', value: String(anime.duration) },
    isManga && anime.chapters && { label: 'Chapters', value: String(anime.chapters) },
    isManga && anime.volumes && { label: 'Volumes', value: String(anime.volumes) },
    anime.rankPopular && { label: 'Most popular', value: `#${anime.rankPopular}` },
    anime.rankRated && { label: 'Top rated', value: `#${anime.rankRated}` },
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <section className="px-3 sm:px-6 pt-20 pb-3 sm:pb-4">
      <div className="relative isolate overflow-hidden rounded-[28px] bg-[#EEECE8] text-[#14151a] lg:min-h-[calc(100svh-7rem)]">
        <MangaTexture src={art?.backdrop ?? anime.banner ?? anime.cover} />

        {/* ── Accent slab (diagonal on desktop, bottom block on mobile) ── */}
        <div
          className="absolute inset-x-0 bottom-0 h-[52%] bg-[var(--accent)] lg:inset-y-0 lg:left-auto lg:right-0 lg:h-auto lg:w-[47%] [clip-path:polygon(0_14%,100%_0,100%_100%,0_100%)] lg:[clip-path:polygon(24%_0,100%_0,100%_100%,0_100%)]"
          aria-hidden="true"
        >
          {/* Giant watermark title on the slab */}
          <span className="absolute bottom-[4%] right-[-2%] select-none whitespace-nowrap font-[family-name:var(--font-anton)] text-[clamp(6rem,17vw,15rem)] uppercase leading-none text-white/90 [text-shadow:0_10px_40px_rgba(0,0,0,0.12)]">
            {watermark}
          </span>
          {/* Speed lines */}
          <div
            className="absolute inset-0 opacity-[0.12]"
            style={{
              backgroundImage:
                'repeating-linear-gradient(115deg, var(--on-accent) 0 1px, transparent 1px 26px)',
            }}
          />
        </div>

        <div className="relative grid lg:grid-cols-[1.1fr_0.9fr] gap-10 px-6 sm:px-10 lg:px-14 pt-8 pb-10 lg:py-12 lg:min-h-[inherit]">
          {/* ── Left: copy ── */}
          <div className="flex flex-col justify-center gap-5 max-w-2xl">
            <Link
              href={isManga ? '/search/manga' : '/search/anime'}
              className="group inline-flex w-fit items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.2em] text-[#14151a]/60 hover:text-[#14151a]"
            >
              <ChevronLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
              Back to browse
            </Link>

            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-[#14151a] px-2.5 py-1 text-[10px] font-mono uppercase tracking-[0.2em] text-white">
                {[anime.format, anime.season && anime.year ? `${anime.season} ${anime.year}` : anime.year]
                  .filter(Boolean)
                  .join(' • ')}
              </span>
              <span className="rounded-md border border-[#14151a]/15 bg-white/60 px-2.5 py-1 text-[10px] font-mono uppercase tracking-[0.2em] text-[#14151a]/70">
                {anime.status}
              </span>
              {anime.studio && (
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#14151a]/55">
                  {anime.studio}
                </span>
              )}
            </div>

            <h1
              className={`font-[family-name:var(--font-anton)] uppercase leading-[0.9] tracking-tight ${titleSize(anime.title)}`}
            >
              {words.join(' ')} {words.length > 0 && <br className="hidden sm:block" />}
              <span className="text-[var(--accent-ink)]">{lastWord}</span>
            </h1>

            {anime.native && (
              <p className="w-fit border-l-4 border-[var(--accent)] bg-[#14151a] px-4 py-2 text-lg sm:text-xl tracking-[0.12em] text-white font-[family-name:var(--font-noto-jp)]">
                {anime.native}
              </p>
            )}

            {anime.description && (
              <div className="flex flex-col gap-2">
                <p className="text-[11px] font-mono font-semibold uppercase tracking-[0.25em]">About:</p>
                <p className="text-sm leading-relaxed text-[#14151a]/75 line-clamp-5 whitespace-pre-line max-w-xl">
                  {anime.description}
                </p>
              </div>
            )}

            {stats.length > 0 && (
              <div className="flex flex-wrap gap-x-7 gap-y-3 pt-1">
                {stats.map((s) => (
                  <Stat key={s.label} {...s} />
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href={watchUrl ?? '#where-to-watch'}
                {...(watchUrl ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-[11px] font-mono uppercase tracking-[0.2em] text-[var(--on-accent)] shadow-lg shadow-black/15 transition hover:brightness-110"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                {isManga ? 'Read now' : 'Watch now'}
              </a>
              <ListEditor
                media={{
                  id: anime.id,
                  type: anime.type,
                  title: anime.title,
                  cover: anime.cover,
                  color: anime.color,
                  format: anime.format,
                  total: isManga ? anime.chapters : anime.episodes,
                  genres: anime.genres,
                  duration: anime.duration,
                }}
              />
              {anime.trailerUrl && (
                <a
                  href={anime.trailerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-full border border-[#14151a]/20 px-5 py-3 text-[11px] font-mono uppercase tracking-[0.2em] text-[#14151a] transition hover:bg-[#14151a] hover:text-white"
                >
                  Trailer
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {anime.genres.slice(0, 5).map((g) => (
                <span
                  key={g}
                  className="rounded-full border border-[#14151a]/12 bg-white/55 px-3 py-1 text-[10px] font-mono uppercase tracking-[0.15em] text-[#14151a]/70"
                >
                  {g}
                </span>
              ))}
            </div>
          </div>

          {/* ── Right: artwork on the slab ── */}
          <div className="relative flex items-end justify-center lg:items-center pt-6 lg:pt-0">
            {heroImg ? (
              // Curated transparent cut-out — no frame, just a drop shadow
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={heroImg}
                alt={anime.title}
                className="relative z-10 max-h-[78svh] w-auto drop-shadow-[0_24px_40px_rgba(0,0,0,0.35)]"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={anime.cover}
                alt={`${anime.title} key visual`}
                className="relative z-10 h-[min(100vw,510px)] lg:h-[min(64svh,560px)] w-auto aspect-[2/3] rounded-[22px] object-cover shadow-[0_30px_60px_-12px_rgba(0,0,0,0.5)] ring-4 ring-white/80 rotate-[2.5deg]"
              />
            )}

            {anime.score && (
              <div className="absolute z-20 left-[4%] bottom-[6%] lg:left-[2%] lg:bottom-[12%] flex h-20 w-20 sm:h-24 sm:w-24 flex-col items-center justify-center rounded-full bg-[#14151a] text-white ring-[6px] ring-[var(--accent)] shadow-xl">
                <span className="font-[family-name:var(--font-anton)] text-2xl sm:text-3xl leading-none">
                  {anime.score.toFixed(1)}
                </span>
                <span className="mt-1 text-[8px] font-mono uppercase tracking-[0.2em] text-white/60">Score</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
