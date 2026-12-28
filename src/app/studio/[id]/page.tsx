import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getStudio } from '@/lib/anilist';
import { parseId, DetailSkeleton } from '@/components/media/media-page';
import { MediaGrid, PageHero, PageShell, Panel, Pill, SectionTitle } from '@/components/kit/kit';
import { Footer } from '@/components/sections/footer';
import { JsonLd, breadcrumbs, itemListSchema } from '@/components/seo/json-ld';

export async function generateMetadata({ params }: PageProps<'/studio/[id]'>): Promise<Metadata> {
  const id = parseId((await params).id);
  const s = id ? await getStudio(id) : null;
  if (!s) return { title: 'Studio not found', robots: { index: false } };
  const top = s.media.slice(0, 4).map((m) => m.title).join(', ');
  const description = `All ${s.media.length} anime by ${s.name}${top ? `, including ${top}` : ''}. Scores, release dates and where to watch.`;
  return {
    title: `${s.name} – Anime Studio & Full Filmography`,
    description: description.slice(0, 160),
    alternates: { canonical: `/studio/${s.id}` },
    openGraph: { url: `/studio/${s.id}`, title: `${s.name} | AniDeen`, description },
  };
}

export default function StudioPage({ params }: PageProps<'/studio/[id]'>) {
  return (
    <main className="flex flex-1 flex-col bg-[#07080B]">
      <Suspense fallback={<DetailSkeleton />}>{params.then(({ id }) => <StudioView rawId={id} />)}</Suspense>
      <Footer />
    </main>
  );
}

async function StudioView({ rawId }: { rawId: string }) {
  const id = parseId(rawId);
  if (!id) notFound();
  const s = await getStudio(id);
  if (!s) notFound();

  const top = [...s.media].sort((a, b) => (b.score ?? 0) - (a.score ?? 0))[0];
  const words = s.name.split(' ');
  const accent = words.length > 1 ? words.pop() : undefined;

  return (
    <PageShell color={top?.color ?? null}>
      <JsonLd
        data={[
          itemListSchema(`Anime by ${s.name}`, s.media),
          breadcrumbs([
            { name: 'AniDeen', path: '/' },
            { name: s.name, path: `/studio/${s.id}` },
          ]),
        ]}
      />
      <PageHero
        eyebrow={s.isAnimationStudio ? 'アニディン • Animation studio' : 'アニディン • Producer'}
        title={words.join(' ')}
        accentWord={accent}
        watermark={s.name.split(' ')[0]}
        texture={top?.cover ?? null}
      >
        <div className="flex flex-wrap gap-2">
          <Pill active>{s.media.length} titles</Pill>
          <Pill>{s.favourites.toLocaleString()} favourites</Pill>
        </div>
      </PageHero>
      <Panel className="p-6 sm:p-10" texture={null}>
        <SectionTitle eyebrow="Newest first" title="Productions" />
        <MediaGrid items={s.media} />
      </Panel>
    </PageShell>
  );
}
