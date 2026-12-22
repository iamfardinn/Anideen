import { Suspense, type CSSProperties } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAnimeDetail } from '@/lib/anilist';
import { seriesPalette } from '@/lib/color';
import { SERIES_ART } from '@/data/anime-art';
import { AnimeHero } from '@/components/anime/anime-hero';
import { CastExplorer } from '@/components/anime/cast-explorer';
import { Footer } from '@/components/sections/footer';

function parseId(raw: string) {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function generateMetadata({ params }: PageProps<'/anime/[id]'>): Promise<Metadata> {
  const id = parseId((await params).id);
  const anime = id ? await getAnimeDetail(id) : null;
  if (!anime) return { title: 'Anime not found — AniDeen' };
  return {
    title: `${anime.title} — AniDeen`,
    description: anime.description.slice(0, 160),
    openGraph: { title: anime.title, images: [anime.banner ?? anime.cover] },
  };
}

export default function AnimePage({ params }: PageProps<'/anime/[id]'>) {
  return (
    <main className="flex-1 bg-[#07080B]">
      <Suspense fallback={<DetailSkeleton />}>
        {params.then(({ id }) => (
          <AnimeDetailView rawId={id} />
        ))}
      </Suspense>
      <Footer />
    </main>
  );
}

async function AnimeDetailView({ rawId }: { rawId: string }) {
  const id = parseId(rawId);
  if (!id) notFound();
  const anime = await getAnimeDetail(id);
  if (!anime) notFound();

  const palette = seriesPalette(anime.color);
  const art = SERIES_ART[anime.id];

  // The whole page is themed from the series' own cover colour
  const theme = {
    '--accent': palette.accent,
    '--accent-ink': palette.accentInk,
    '--on-accent': palette.onAccent,
    backgroundColor: palette.frame,
  } as CSSProperties;

  return (
    <div style={theme}>
      <AnimeHero anime={anime} art={art} />
      <CastExplorer
        characters={anime.characters}
        seriesTitle={anime.title}
        seriesImage={anime.banner ?? anime.cover}
        backdrop={art?.backdrop ?? anime.banner}
        overrides={art?.characters}
      />
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="px-3 sm:px-6 pt-20 pb-6 flex flex-col gap-4" aria-busy="true" aria-label="Loading anime">
      <div className="h-[calc(100svh-7rem)] min-h-[520px] rounded-[28px] bg-white/[0.04] animate-pulse" />
      <div className="h-[420px] rounded-[28px] bg-white/[0.03] animate-pulse" />
    </div>
  );
}
