import { Suspense } from 'react';
import type { Metadata } from 'next';
import { SeasonalClient } from '@/components/browse/seasonal-client';
import { CardSkeletonGrid, PageHero, PageShell, Panel } from '@/components/kit/kit';
import { Footer } from '@/components/sections/footer';

export const metadata: Metadata = {
  title: 'Seasonal Anime Chart – Every Anime Airing This Season',
  description:
    'The full seasonal anime chart: every TV series, movie, OVA and ONA airing this season, sorted by popularity. Browse winter, spring, summer and fall seasons past and upcoming.',
  alternates: { canonical: '/seasonal' },
};

export default function SeasonalPage({ searchParams }: PageProps<'/seasonal'>) {
  return (
    <main className="flex flex-1 flex-col bg-[#07080B]">
      <PageShell>
        <PageHero
          eyebrow="アニディン • Season chart"
          title="Seasonal"
          accentWord="Chart"
          watermark="SEASON"
          description="Every anime airing in a season, grouped by format and sorted by popularity. Step back through past seasons or peek at what's announced."
        />
        <Suspense
          fallback={
            <Panel className="p-8" as="div">
              <CardSkeletonGrid />
            </Panel>
          }
        >
          {searchParams.then((sp) => (
            <SeasonalClient
              initialSeason={typeof sp.season === 'string' ? sp.season : undefined}
              initialYear={typeof sp.year === 'string' ? sp.year : undefined}
            />
          ))}
        </Suspense>
      </PageShell>
      <Footer />
    </main>
  );
}
