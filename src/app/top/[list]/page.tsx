import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Star } from 'lucide-react';
import { getTopList, TOP_LISTS, type TopListKey } from '@/lib/anilist';
import type { MediaCardData } from '@/lib/anilist-client';
import { ANTON, MediaCard, PageHero, PageShell, Panel, mediaHref } from '@/components/kit/kit';
import { Footer } from '@/components/sections/footer';
import { JsonLd, itemListSchema } from '@/components/seo/json-ld';

const LISTS = {
  ...TOP_LISTS,
  manga: { label: 'Top 100 manga', sort: 'SCORE_DESC', status: undefined },
} as const;
type ListKey = keyof typeof LISTS;

const SEO: Record<ListKey, { title: string; description: string }> = {
  rated: {
    title: 'Top 100 Anime of All Time – Highest Rated Anime',
    description: 'The 100 highest rated anime of all time, ranked by fans. Scores, episodes, seasons and genres for the best anime ever made.',
  },
  trending: {
    title: 'Trending Anime Right Now – Most Watched This Week',
    description: 'The anime everyone is watching right now, ranked by current activity. Updated hourly.',
  },
  popular: {
    title: 'Most Popular Anime of All Time',
    description: 'The 100 most popular anime of all time by number of fans tracking them — from classics to the latest hits.',
  },
  upcoming: {
    title: 'Most Anticipated Upcoming Anime',
    description: 'The most anticipated upcoming anime that have not aired yet, ranked by how many fans are waiting for them.',
  },
  manga: {
    title: 'Top 100 Manga of All Time – Highest Rated Manga',
    description: 'The 100 highest rated manga, manhwa and light novels of all time, ranked by readers.',
  },
};

const TABS: { key: ListKey; label: string }[] = [
  { key: 'rated', label: 'Top 100' },
  { key: 'trending', label: 'Trending' },
  { key: 'popular', label: 'Popular' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'manga', label: 'Top manga' },
];

export function generateStaticParams() {
  return Object.keys(LISTS).map((list) => ({ list }));
}

export async function generateMetadata({ params }: PageProps<'/top/[list]'>): Promise<Metadata> {
  const { list } = await params;
  const l = LISTS[list as ListKey];
  if (!l) return { title: 'Rankings', robots: { index: false } };
  const seo = SEO[list as ListKey];
  return {
    title: seo.title,
    description: seo.description,
    alternates: { canonical: `/top/${list}` },
    openGraph: { url: `/top/${list}`, title: `${seo.title} | AniDeen`, description: seo.description },
  };
}

export default function TopPage({ params }: PageProps<'/top/[list]'>) {
  return (
    <main className="flex flex-1 flex-col bg-[#07080B]">
      <Suspense fallback={<TopSkeleton />}>{params.then(({ list }) => <TopView list={list} />)}</Suspense>
      <Footer />
    </main>
  );
}

function TopSkeleton() {
  return (
    <div className="flex flex-col gap-4 px-3 sm:px-6 pt-20 pb-6" aria-hidden="true">
      <div className="h-72 animate-pulse rounded-[28px] bg-white/[0.04]" />
      <div className="h-[600px] animate-pulse rounded-[28px] bg-white/[0.03]" />
    </div>
  );
}

async function TopView({ list }: { list: string }) {
  if (!(list in LISTS)) notFound();
  const key = list as ListKey;
  const items =
    key === 'manga' ? await getTopList('rated', 'MANGA') : await getTopList(key as TopListKey, 'ANIME');

  const [title, ...rest] = LISTS[key].label.split(' ');

  return (
      <PageShell>
        {items && <JsonLd data={itemListSchema(SEO[key].title, items)} />}
        <PageHero
          eyebrow="アニディン • Rankings"
          title={title}
          accentWord={rest.join(' ')}
          watermark="TOP 100"
          description="Live leaderboards from the AniList community — refreshed every hour."
          texture={items?.[0]?.cover ?? null}
        >
          <nav className="flex flex-wrap gap-2" aria-label="Ranking lists">
            {TABS.map((t) => (
              <Link
                key={t.key}
                href={`/top/${t.key}`}
                aria-current={t.key === key ? 'page' : undefined}
                className={`rounded-full border px-4 py-2 text-[11px] font-mono uppercase tracking-[0.18em] transition ${
                  t.key === key
                    ? 'border-[#14151a] bg-[#14151a] text-white'
                    : 'border-[#14151a]/15 bg-white/60 text-[#14151a]/70 hover:border-[#14151a] hover:text-[#14151a]'
                }`}
              >
                {t.label}
              </Link>
            ))}
          </nav>
        </PageHero>

        {!items ? (
          <Panel className="p-10 text-center">
            <p className={`${ANTON} text-3xl uppercase`}>Couldn&apos;t load rankings</p>
            <p className="mt-2 text-sm text-[#14151a]/60">AniList may be rate-limiting. Refresh in a minute.</p>
          </Panel>
        ) : (
          <>
            {/* Podium */}
            <Panel className="p-6 sm:p-10" texture={null}>
              <div className="grid grid-cols-3 items-end gap-3 sm:gap-6 max-w-3xl mx-auto">
                {[items[1], items[0], items[2]].map((m, i) =>
                  m ? (
                    <div key={m.id} className={i === 1 ? 'sm:-translate-y-6' : ''}>
                      <MediaCard media={m} rank={[2, 1, 3][i]} />
                    </div>
                  ) : null,
                )}
              </div>
            </Panel>
            <Panel className="p-3 sm:p-6" texture={null}>
              <ol className="flex flex-col gap-2">
                {items.slice(3).map((m, i) => (
                  <RankRow key={m.id} media={m} rank={i + 4} />
                ))}
              </ol>
            </Panel>
          </>
        )}
      </PageShell>
  );
}

function RankRow({ media, rank }: { media: MediaCardData; rank: number }) {
  return (
    <li>
      <Link
        href={mediaHref(media)}
        className="group flex items-center gap-3 sm:gap-5 rounded-2xl bg-white/55 px-3 py-2.5 sm:px-5 transition hover:bg-white"
      >
        <span className={`${ANTON} w-10 shrink-0 text-right text-2xl sm:text-3xl text-[#14151a]/30 group-hover:text-[var(--accent-ink)] tabular-nums`}>
          {rank}
        </span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={media.cover} alt="" loading="lazy" className="h-16 w-11 shrink-0 rounded-lg object-cover" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm sm:text-[15px] font-bold">{media.title}</span>
          <span className="mt-1 flex flex-wrap gap-1">
            {media.genres.slice(0, 3).map((g) => (
              <span key={g} className="rounded-full bg-[#14151a]/[0.06] px-2 py-0.5 text-[9px] font-mono uppercase tracking-[0.12em] text-[#14151a]/60">
                {g}
              </span>
            ))}
          </span>
        </span>
        <span className="hidden md:flex w-36 shrink-0 flex-col text-[11px] font-mono uppercase tracking-wide text-[#14151a]/60">
          <span className="font-semibold text-[#14151a]">{media.format}</span>
          {media.type === 'MANGA'
            ? media.chapters && `${media.chapters} chapters`
            : media.episodes && `${media.episodes} episodes`}
        </span>
        <span className="hidden lg:flex w-32 shrink-0 flex-col text-[11px] font-mono uppercase tracking-wide text-[#14151a]/60">
          <span className="font-semibold text-[#14151a]">{media.season && media.year ? `${media.season} ${media.year}` : media.year}</span>
          {media.status}
        </span>
        {media.score && (
          <span className="flex shrink-0 items-center gap-1 rounded-full bg-[#14151a] px-2.5 py-1 text-[12px] font-mono font-bold text-white">
            <Star className="h-3 w-3 fill-[var(--accent)] text-[var(--accent)]" />
            {media.score.toFixed(1)}
          </span>
        )}
      </Link>
    </li>
  );
}
