import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { Star } from 'lucide-react';
import { seriesPalette } from '@/lib/color';
import type { MediaCardData } from '@/lib/anilist-client';
import { MangaTexture } from '@/components/anime/manga-texture';

// ─────────────────────────────────────────────────────────────────────────────
// AniDeen UI kit — the shared building blocks for every catalogue page.
// Design language (from the detail pages): dark tinted frame, rounded light
// "paper" panels with manga texture, Anton poster type, mono eyebrows, and a
// per-page accent exposed as CSS variables.
// ─────────────────────────────────────────────────────────────────────────────

export const ANTON = 'font-[family-name:var(--font-anton)]';
export const PAPER = '#EEECE8';
export const INK = '#14151a';

export function themeVars(color: string | null): CSSProperties {
  const p = seriesPalette(color);
  return {
    '--accent': p.accent,
    '--accent-ink': p.accentInk,
    '--on-accent': p.onAccent,
  } as CSSProperties;
}

/** Page wrapper: dark frame + navbar clearance + consistent gutters. */
export function PageShell({ children, color = null }: { children: ReactNode; color?: string | null }) {
  return (
    <div
      className="flex flex-1 flex-col gap-3 sm:gap-4 px-3 sm:px-6 pt-20 pb-6"
      style={{ ...themeVars(color), backgroundColor: seriesPalette(color).frame }}
    >
      {children}
    </div>
  );
}

/** Light paper panel (the core surface of the design). */
export function Panel({
  children,
  className = '',
  texture,
  textureStrength,
  as: Tag = 'section',
  ...rest
}: {
  children: ReactNode;
  className?: string;
  texture?: string | null;
  textureStrength?: number;
  as?: 'section' | 'div' | 'aside' | 'article';
} & React.HTMLAttributes<HTMLElement>) {
  return (
    <Tag
      className={`relative isolate overflow-hidden rounded-[28px] bg-[#EEECE8] text-[#14151a] ${className}`}
      {...rest}
    >
      {texture !== undefined && <MangaTexture src={texture} strength={textureStrength} />}
      <div className="relative">{children}</div>
    </Tag>
  );
}

/** Dark translucent panel used for sidebars/secondary columns. */
export function DarkPanel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-[28px] border border-white/[0.06] bg-white/[0.04] ${className}`}>{children}</div>
  );
}

/** Poster-style page header: eyebrow, giant Anton title, accent slab + watermark. */
export function PageHero({
  eyebrow,
  title,
  accentWord,
  watermark,
  description,
  children,
  texture = null,
}: {
  eyebrow: string;
  title: string;
  accentWord?: string;
  watermark?: string;
  description?: ReactNode;
  children?: ReactNode;
  texture?: string | null;
}) {
  return (
    <Panel texture={texture} textureStrength={0.1}>
      {/* Accent slab with watermark */}
      <div
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-[34%] bg-[var(--accent)] md:block [clip-path:polygon(22%_0,100%_0,100%_100%,0_100%)]"
        aria-hidden="true"
      >
        <span
          className={`${ANTON} absolute bottom-[-6%] right-[-2%] whitespace-nowrap text-[clamp(5rem,12vw,11rem)] uppercase leading-none text-white/90`}
        >
          {watermark ?? title.split(' ')[0]}
        </span>
        <div
          className="absolute inset-0 opacity-[0.12]"
          style={{ backgroundImage: 'repeating-linear-gradient(115deg, var(--on-accent) 0 1px, transparent 1px 26px)' }}
        />
      </div>

      <div className="relative flex flex-col gap-4 px-6 py-8 sm:px-10 sm:py-10 lg:px-14 md:max-w-[68%]">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className={`${ANTON} text-[clamp(2.75rem,7vw,6rem)] uppercase leading-[0.9]`}>
          {title} {accentWord && <span className="text-[var(--accent-ink)]">{accentWord}</span>}
        </h1>
        {description && <div className="max-w-xl text-sm leading-relaxed text-[#14151a]/70">{description}</div>}
        {children}
      </div>
    </Panel>
  );
}

export function Eyebrow({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <p className={`text-[10px] font-mono font-semibold uppercase tracking-[0.3em] text-[var(--accent-ink)] ${className}`}>
      {children}
    </p>
  );
}

/** Section heading inside a panel. `dark` for use on the dark frame. */
export function SectionTitle({
  eyebrow,
  title,
  action,
  dark = false,
}: {
  eyebrow?: string;
  title: string;
  action?: ReactNode;
  dark?: boolean;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div className="flex flex-col gap-1.5">
        {eyebrow && (
          <p
            className={`text-[10px] font-mono font-semibold uppercase tracking-[0.3em] ${
              dark ? 'text-[var(--accent)]' : 'text-[var(--accent-ink)]'
            }`}
          >
            {eyebrow}
          </p>
        )}
        <h2 className={`${ANTON} text-3xl sm:text-4xl uppercase leading-none ${dark ? 'text-white' : ''}`}>{title}</h2>
      </div>
      {action}
    </div>
  );
}

export function Pill({ children, active = false }: { children: ReactNode; active?: boolean }) {
  return (
    <span
      className={`rounded-full border px-3 py-1 text-[10px] font-mono uppercase tracking-[0.15em] ${
        active ? 'border-[#14151a] bg-[#14151a] text-white' : 'border-[#14151a]/12 bg-white/55 text-[#14151a]/70'
      }`}
    >
      {children}
    </span>
  );
}

// ─── Media cards ─────────────────────────────────────────────────────────────

export function mediaHref(m: { id: number; type: string }) {
  return `/${m.type === 'MANGA' ? 'manga' : 'anime'}/${m.id}`;
}

/** Poster card — same anatomy as the cast cards: image, paper fade, mono label, round score. */
export function MediaCard({ media, rank, sub }: { media: MediaCardData; rank?: number; sub?: string }) {
  const p = seriesPalette(media.color);
  const meta =
    sub ??
    [
      media.format,
      media.type === 'MANGA'
        ? media.chapters && `${media.chapters} ch`
        : media.episodes && `${media.episodes} eps`,
      media.year,
    ]
      .filter(Boolean)
      .join(' · ');

  return (
    <Link
      href={mediaHref(media)}
      className="group relative block aspect-[2/3] overflow-hidden rounded-[22px] bg-[#1a1c22] shadow-[0_18px_40px_-14px_rgba(0,0,0,0.55)] ring-1 ring-black/5 transition-transform duration-300 hover:-translate-y-1 focus-visible:-translate-y-1"
      style={{ '--card-accent': p.accent, '--card-ink': p.accentInk } as CSSProperties}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={media.cover}
        alt=""
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#EEECE8] via-[#EEECE8]/80 via-25% to-transparent to-55%" />
      <div className="absolute inset-x-0 top-0 h-1 bg-[var(--card-accent)] opacity-0 transition-opacity group-hover:opacity-100" />

      {rank !== undefined && (
        <span className={`${ANTON} absolute left-3 top-3 rounded-lg bg-[#14151a] px-2 py-1 text-lg leading-none text-white`}>
          #{rank}
        </span>
      )}
      {media.score && (
        <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-[#14151a]/85 px-2 py-1 text-[11px] font-mono font-bold text-white backdrop-blur">
          <Star className="h-3 w-3 fill-[var(--card-accent)] text-[var(--card-accent)]" />
          {media.score.toFixed(1)}
        </span>
      )}

      <div className="absolute inset-x-0 bottom-0 p-3.5">
        <p className="truncate text-[9px] font-mono uppercase tracking-[0.18em] text-[var(--card-ink)]">{meta}</p>
        <p className="mt-1 font-bold leading-tight text-[#14151a] line-clamp-2 text-[13px] sm:text-sm">{media.title}</p>
      </div>
    </Link>
  );
}

export function MediaGrid({ items, ranked = false }: { items: MediaCardData[]; ranked?: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {items.map((m, i) => (
        <MediaCard key={m.id} media={m} rank={ranked ? i + 1 : undefined} />
      ))}
    </div>
  );
}

export function CardSkeletonGrid({ count = 12 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="aspect-[2/3] animate-pulse rounded-[22px] bg-[#14151a]/10" />
      ))}
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 py-16 text-center">
      <p className={`${ANTON} text-3xl uppercase text-[#14151a]/80`}>{title}</p>
      {children && <div className="max-w-md text-sm text-[#14151a]/60">{children}</div>}
    </div>
  );
}
