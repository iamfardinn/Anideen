import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ThumbsUp } from 'lucide-react';
import { getReview } from '@/lib/anilist';
import { parseId, DetailSkeleton } from '@/components/media/media-page';
import { ANTON, MediaCard, PageShell, Panel } from '@/components/kit/kit';
import { Footer } from '@/components/sections/footer';

export async function generateMetadata({ params }: PageProps<'/review/[id]'>): Promise<Metadata> {
  const id = parseId((await params).id);
  const r = id ? await getReview(id) : null;
  return { title: r ? `Review of ${r.media.title} by ${r.user.name} — AniDeen` : 'Review not found — AniDeen' };
}

export default function ReviewPage({ params }: PageProps<'/review/[id]'>) {
  return (
    <main className="flex flex-1 flex-col bg-[#07080B]">
      <Suspense fallback={<DetailSkeleton />}>{params.then(({ id }) => <ReviewView rawId={id} />)}</Suspense>
      <Footer />
    </main>
  );
}

async function ReviewView({ rawId }: { rawId: string }) {
  const id = parseId(rawId);
  if (!id) notFound();
  const r = await getReview(id);
  if (!r) notFound();

  const date = new Date(r.createdAt * 1000).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <PageShell color={r.media.color}>
      <div className="grid gap-3 sm:gap-4 lg:grid-cols-[1fr_280px]">
        <Panel className="p-6 sm:p-12" texture={r.media.banner} textureStrength={0.08} as="article">
          <p className="text-[10px] font-mono font-semibold uppercase tracking-[0.3em] text-[var(--accent-ink)]">
            Review · {date}
          </p>
          <h1 className={`${ANTON} mt-3 text-[clamp(2.25rem,5vw,4.5rem)] uppercase leading-[0.92]`}>{r.media.title}</h1>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {r.user.avatar && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={r.user.avatar} alt="" className="h-10 w-10 rounded-full object-cover" />
            )}
            <span className="font-bold">by {r.user.name}</span>
            <span className={`${ANTON} rounded-lg bg-[var(--accent)] px-3 py-1.5 text-2xl leading-none text-[var(--on-accent)]`}>
              {r.score}/100
            </span>
          </div>
          <p className="mt-8 border-l-4 border-[var(--accent)] pl-4 text-lg font-semibold leading-snug">{r.summary}</p>
          <div className="mt-8 max-w-3xl whitespace-pre-line text-[15px] leading-[1.8] text-[#14151a]/80">{r.body}</div>
          <p className="mt-10 flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-[#14151a]/55">
            <ThumbsUp className="h-4 w-4" /> {r.rating} out of {r.ratingAmount} users liked this review
          </p>
        </Panel>
        <aside className="lg:sticky lg:top-20 h-fit">
          <MediaCard media={r.media} />
        </aside>
      </div>
    </PageShell>
  );
}
