'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { gql, MEDIA_CARD_FIELDS, SEASONS, seasonOf, titleCase, toCard, type MediaCardData, type Season } from '@/lib/anilist-client';
import { ANTON, CardSkeletonGrid, EmptyState, MediaGrid, Panel, SectionTitle } from '@/components/kit/kit';
import { useNow } from '@/components/media/countdown';

const QUERY = `
  query ($season: MediaSeason, $year: Int, $page: Int) {
    Page(page: $page, perPage: 50) {
      pageInfo { hasNextPage }
      media(season: $season, seasonYear: $year, type: ANIME, sort: POPULARITY_DESC, isAdult: false) { ${MEDIA_CARD_FIELDS} }
    }
  }
`;

// AniList's season chart groups by format
const GROUPS: { title: string; formats: string[] }[] = [
  { title: 'TV', formats: ['TV'] },
  { title: 'TV Short', formats: ['TV Short'] },
  { title: 'Movies', formats: ['Movie'] },
  { title: 'OVA / ONA / Specials', formats: ['OVA', 'ONA', 'Special', 'Music'] },
];

function shift(season: Season, year: number, by: number) {
  const i = SEASONS.indexOf(season) + by;
  return { season: SEASONS[(i + 4) % 4], year: year + Math.floor(i / 4) };
}

/** `initialSeason`/`initialYear` come from the URL (read on the server); missing → current season. */
export function SeasonalClient({ initialSeason, initialYear }: { initialSeason?: string; initialYear?: string }) {
  const now = useNow();

  const current = now ? seasonOf(new Date(now)) : null;
  const fromUrl = initialSeason?.toUpperCase() as Season | undefined;
  const season = (fromUrl && SEASONS.includes(fromUrl) ? fromUrl : undefined) || current?.season;
  const year = Number(initialYear) || current?.year;

  const [items, setItems] = useState<MediaCardData[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!season || !year) return;
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset on season change
    setItems(null);
    setError(null);
    (async () => {
      try {
        const all: MediaCardData[] = [];
        for (let page = 1; page <= 3; page++) {
          const data = await gql(QUERY, { season, year, page });
          all.push(...data.Page.media.map(toCard));
          if (!cancelled) setItems([...all]); // show the first page immediately
          if (!data.Page.pageInfo.hasNextPage) break;
        }
        if (!cancelled) setItems(all);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Failed to load');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [season, year]);

  const grouped = useMemo(
    () =>
      GROUPS.map((g) => ({ ...g, items: (items ?? []).filter((m) => g.formats.includes(m.format ?? '')) })).filter(
        (g) => g.items.length > 0,
      ),
    [items],
  );

  if (!season || !year) {
    return (
      <Panel className="p-8" as="div">
        <CardSkeletonGrid />
      </Panel>
    );
  }

  const prev = shift(season, year, -1);
  const next = shift(season, year, 1);
  const href = (s: { season: Season; year: number }) => `/seasonal?season=${s.season.toLowerCase()}&year=${s.year}`;

  return (
    <>
      <Panel className="p-5 sm:p-8" as="div">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Link href={href(prev)} aria-label={`${titleCase(prev.season)} ${prev.year}`} className="flex h-11 w-11 items-center justify-center rounded-full border border-[#14151a]/15 bg-white/70 transition hover:bg-[#14151a] hover:text-white">
              <ChevronLeft className="h-4 w-4" />
            </Link>
            <p className={`${ANTON} min-w-[200px] text-center text-3xl sm:text-4xl uppercase`}>
              {titleCase(season)} <span className="text-[var(--accent-ink)]">{year}</span>
            </p>
            <Link href={href(next)} aria-label={`${titleCase(next.season)} ${next.year}`} className="flex h-11 w-11 items-center justify-center rounded-full border border-[#14151a]/15 bg-white/70 transition hover:bg-[#14151a] hover:text-white">
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          <nav className="flex flex-wrap gap-2" aria-label="Seasons">
            {SEASONS.map((s) => (
              <Link
                key={s}
                href={href({ season: s, year })}
                aria-current={s === season ? 'page' : undefined}
                className={`rounded-full border px-4 py-2 text-[11px] font-mono uppercase tracking-[0.18em] transition ${
                  s === season ? 'border-[#14151a] bg-[#14151a] text-white' : 'border-[#14151a]/15 bg-white/60 text-[#14151a]/70 hover:border-[#14151a]'
                }`}
              >
                {titleCase(s)}
              </Link>
            ))}
          </nav>
        </div>
      </Panel>

      {error ? (
        <Panel className="p-8" as="div">
          <EmptyState title="Couldn't load">{error}</EmptyState>
        </Panel>
      ) : !items ? (
        <Panel className="p-8" as="div">
          <CardSkeletonGrid />
        </Panel>
      ) : grouped.length === 0 ? (
        <Panel className="p-8" as="div">
          <EmptyState title="Nothing announced yet">Check back closer to the season.</EmptyState>
        </Panel>
      ) : (
        grouped.map((g) => (
          <Panel key={g.title} className="p-5 sm:p-10" as="div">
            <SectionTitle eyebrow={`${g.items.length} titles`} title={g.title} />
            <MediaGrid items={g.items} />
          </Panel>
        ))
      )}
    </>
  );
}
