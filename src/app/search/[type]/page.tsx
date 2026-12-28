import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BrowseClient } from '@/components/browse/browse-client';
import { CardSkeletonGrid, PageHero, PageShell, Panel } from '@/components/kit/kit';
import { Footer } from '@/components/sections/footer';

const TYPES = { anime: 'ANIME', manga: 'MANGA' } as const;

export function generateStaticParams() {
  return [{ type: 'anime' }, { type: 'manga' }];
}

export async function generateMetadata({ params }: PageProps<'/search/[type]'>): Promise<Metadata> {
  const { type } = await params;
  const noun = type === 'manga' ? 'Manga' : 'Anime';
  return {
    title: `Browse & Search ${noun} by Genre, Year${type === 'manga' ? '' : ', Season'} & Format`,
    description:
      type === 'manga'
        ? 'Search every manga, manhwa and light novel. Filter by genre, year, format and status, sorted by popularity, score or trending.'
        : 'Search every anime. Filter by genre, year, season, format and airing status — sorted by popularity, score or what is trending now.',
    // Filtered result pages all canonicalise to the main browse page
    alternates: { canonical: `/search/${type === 'manga' ? 'manga' : 'anime'}` },
  };
}

export default function BrowsePage({ params }: PageProps<'/search/[type]'>) {
  return (
    <main className="flex flex-1 flex-col bg-[#07080B]">
      <Suspense fallback={<div className="h-[80svh]" />}>{params.then(({ type }) => <BrowseView type={type} />)}</Suspense>
      <Footer />
    </main>
  );
}

function BrowseView({ type }: { type: string }) {
  const mediaType = TYPES[type as keyof typeof TYPES];
  if (!mediaType) notFound();

  return (
      <PageShell>
        <PageHero
          eyebrow={`アニディン • ${type === 'manga' ? 'Manga catalogue' : 'Anime catalogue'}`}
          title="Browse"
          accentWord={type === 'manga' ? 'Manga' : 'Anime'}
          watermark={type === 'manga' ? 'MANGA' : 'ANIME'}
          description={
            type === 'manga'
              ? 'Search every manga, manhwa and light novel on AniList. Filter by genre, year, format and status.'
              : 'Search every anime on AniList. Filter by genre, year, season, format and status — then add it to your list.'
          }
        />
        {/* useSearchParams lives in the client — Suspense lets the shell prerender */}
        <Suspense
          fallback={
            <Panel className="p-8" as="div">
              <CardSkeletonGrid />
            </Panel>
          }
        >
          <BrowseClient type={mediaType} />
        </Suspense>
      </PageShell>
  );
}
