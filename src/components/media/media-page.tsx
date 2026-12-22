import { Suspense, type CSSProperties } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getMediaDetail, getMediaExtras } from '@/lib/anilist';
import type { MediaType } from '@/lib/anilist-client';
import { seriesPalette } from '@/lib/color';
import { SERIES_ART } from '@/data/anime-art';
import { AnimeHero } from '@/components/anime/anime-hero';
import { CastExplorer } from '@/components/anime/cast-explorer';
import { MediaExtrasView } from './media-extras';

// Shared by /anime/[id] and /manga/[id].

export function parseId(raw: string) {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function mediaMetadata(rawId: string, type: MediaType): Promise<Metadata> {
  const id = parseId(rawId);
  const media = id ? await getMediaDetail(id, type) : null;
  if (!media) return { title: `${type === 'MANGA' ? 'Manga' : 'Anime'} not found — AniDeen` };
  return {
    title: `${media.title} — AniDeen`,
    description: media.description.slice(0, 160),
    openGraph: { title: media.title, images: [media.banner ?? media.cover] },
  };
}

export async function MediaDetailView({ rawId, type }: { rawId: string; type: MediaType }) {
  const id = parseId(rawId);
  if (!id) notFound();
  const media = await getMediaDetail(id, type);
  if (!media) notFound();

  const palette = seriesPalette(media.color);
  const art = SERIES_ART[media.id];

  // The whole page is themed from the series' own cover colour
  const theme = {
    '--accent': palette.accent,
    '--accent-ink': palette.accentInk,
    '--on-accent': palette.onAccent,
    backgroundColor: palette.frame,
  } as CSSProperties;

  return (
    <div style={theme}>
      <Suspense fallback={<AnimeHero anime={media} art={art} />}>
        <HeroWithWatchLink media={media} art={art} />
      </Suspense>
      <CastExplorer
        characters={media.characters}
        seriesTitle={media.title}
        seriesImage={media.banner ?? media.cover}
        backdrop={art?.backdrop ?? media.banner}
        overrides={art?.characters}
      />
      <Suspense fallback={<ExtrasSkeleton />}>
        <Extras media={media} />
      </Suspense>
    </div>
  );
}

type Media = NonNullable<Awaited<ReturnType<typeof getMediaDetail>>>;

/** Upgrades "Watch now" to the first official streaming link once extras load. */
async function HeroWithWatchLink({ media, art }: { media: Media; art: (typeof SERIES_ART)[number] | undefined }) {
  const extras = await getMediaExtras(media.id);
  const watchUrl = extras?.links.find((l) => l.type === 'STREAMING')?.url ?? null;
  return <AnimeHero anime={media} art={art} watchUrl={watchUrl} />;
}

async function Extras({ media }: { media: Media }) {
  const extras = await getMediaExtras(media.id);
  if (!extras) return null;
  return <MediaExtrasView anime={media} extras={extras} />;
}

function ExtrasSkeleton() {
  return (
    <div className="grid gap-4 px-3 sm:px-6 pb-6 lg:grid-cols-[1.25fr_1fr]" aria-hidden="true">
      <div className="h-80 animate-pulse rounded-[28px] bg-white/[0.04]" />
      <div className="h-80 animate-pulse rounded-[28px] bg-white/[0.04]" />
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="px-3 sm:px-6 pt-20 pb-6 flex flex-col gap-4" aria-busy="true" aria-label="Loading">
      <div className="h-[calc(100svh-7rem)] min-h-[520px] rounded-[28px] bg-white/[0.04] animate-pulse" />
      <div className="h-[420px] rounded-[28px] bg-white/[0.03] animate-pulse" />
    </div>
  );
}
