'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import {
  ANIME_FORMATS,
  GENRES,
  MANGA_FORMATS,
  MEDIA_CARD_FIELDS,
  SEASONS,
  SORTS,
  STATUSES,
  gql,
  prettyFormat,
  titleCase,
  toCard,
  type MediaCardData,
  type MediaType,
} from '@/lib/anilist-client';
import { CardSkeletonGrid, EmptyState, MediaGrid, Panel } from '@/components/kit/kit';

const QUERY = `
  query ($page: Int, $type: MediaType, $search: String, $genres: [String], $year: Int, $yearLike: String,
         $season: MediaSeason, $format: [MediaFormat], $status: MediaStatus, $sort: [MediaSort]) {
    Page(page: $page, perPage: 30) {
      pageInfo { hasNextPage }
      media(type: $type, search: $search, genre_in: $genres, seasonYear: $year, startDate_like: $yearLike,
            season: $season, format_in: $format, status: $status, sort: $sort, isAdult: false) {
        ${MEDIA_CARD_FIELDS}
      }
    }
  }
`;

const THIS_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: THIS_YEAR + 2 - 1960 }, (_, i) => THIS_YEAR + 1 - i);

type Filters = {
  q: string;
  genre: string;
  year: string;
  season: string;
  format: string;
  status: string;
  sort: string;
};

const KEYS: (keyof Filters)[] = ['q', 'genre', 'year', 'season', 'format', 'status', 'sort'];

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5">
      <span className="text-[10px] font-mono font-semibold uppercase tracking-[0.25em] text-[#14151a]/55">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`h-11 w-full rounded-xl border px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer ${
          value ? 'border-[#14151a] bg-[#14151a] text-white' : 'border-[#14151a]/12 bg-white/70 text-[#14151a]'
        }`}
      >
        <option value="">Any</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function BrowseClient({ type }: { type: MediaType }) {
  const router = useRouter();
  const params = useSearchParams();

  const filters: Filters = useMemo(
    () => Object.fromEntries(KEYS.map((k) => [k, params.get(k) ?? ''])) as Filters,
    [params],
  );
  const [query, setQuery] = useState(filters.q);
  const [items, setItems] = useState<MediaCardData[]>([]);
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const reqId = useRef(0);

  const setFilter = useCallback(
    (key: keyof Filters, value: string) => {
      const next = new URLSearchParams(params.toString());
      if (value) next.set(key, value);
      else next.delete(key);
      router.replace(`?${next.toString()}`, { scroll: false });
    },
    [params, router],
  );

  // Debounce the text box into the URL
  useEffect(() => {
    if (query === filters.q) return;
    const t = setTimeout(() => setFilter('q', query.trim()), 400);
    return () => clearTimeout(t);
  }, [query, filters.q, setFilter]);

  const load = useCallback(
    async (pageNum: number) => {
      const id = ++reqId.current;
      setLoading(true);
      setError(null);
      try {
        const vars: Record<string, unknown> = {
          page: pageNum,
          type,
          search: filters.q || undefined,
          genres: filters.genre ? [filters.genre] : undefined,
          format: filters.format ? [filters.format] : undefined,
          status: filters.status || undefined,
          sort: [filters.sort || (filters.q ? 'SEARCH_MATCH' : 'POPULARITY_DESC')],
        };
        if (filters.year) {
          if (type === 'ANIME') vars.year = Number(filters.year);
          else vars.yearLike = `${filters.year}%`;
        }
        if (type === 'ANIME' && filters.season) vars.season = filters.season;

        const data = await gql(QUERY, vars);
        if (id !== reqId.current) return; // a newer request won
        const cards = data.Page.media.map(toCard);
        setItems((prev) => (pageNum === 1 ? cards : [...prev, ...cards]));
        setHasNext(data.Page.pageInfo.hasNextPage);
        setPage(pageNum);
      } catch (e) {
        if (id === reqId.current) setError(e instanceof Error ? e.message : 'Something went wrong');
      } finally {
        if (id === reqId.current) setLoading(false);
      }
    },
    [filters, type],
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch on filter change
    load(1);
  }, [load]);

  const formats = type === 'ANIME' ? ANIME_FORMATS : MANGA_FORMATS;
  const activeCount = KEYS.filter((k) => k !== 'q' && k !== 'sort' && filters[k]).length;
  const noun = type === 'ANIME' ? 'anime' : 'manga';

  return (
    <>
      <Panel className="p-5 sm:p-8" as="div">
        {/* Search row */}
        <div className="flex gap-2">
          <label className="relative flex-1">
            <span className="sr-only">Search {noun}</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#14151a]/45" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${noun} — title, romaji or Japanese`}
              className="h-12 w-full rounded-2xl border border-[#14151a]/12 bg-white/80 pl-11 pr-4 text-[15px] outline-none placeholder:text-[#14151a]/40 focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              autoFocus={!filters.q}
            />
          </label>
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            aria-expanded={showFilters}
            className="flex h-12 items-center gap-2 rounded-2xl bg-[#14151a] px-4 text-[11px] font-mono uppercase tracking-[0.2em] text-white md:hidden cursor-pointer"
          >
            <SlidersHorizontal className="h-4 w-4" />
            {activeCount > 0 ? activeCount : 'Filters'}
          </button>
        </div>

        {/* Filters */}
        <div
          className={`${showFilters ? 'grid' : 'hidden'} mt-4 grid-cols-2 gap-3 md:grid md:grid-cols-3 ${
            type === 'ANIME' ? 'lg:grid-cols-6' : 'lg:grid-cols-5'
          }`}
        >
          <Select label="Genre" value={filters.genre} onChange={(v) => setFilter('genre', v)} options={GENRES.map((g) => ({ value: g, label: g }))} />
          <Select label="Year" value={filters.year} onChange={(v) => setFilter('year', v)} options={YEARS.map((y) => ({ value: String(y), label: String(y) }))} />
          {type === 'ANIME' && (
            <Select label="Season" value={filters.season} onChange={(v) => setFilter('season', v)} options={SEASONS.map((s) => ({ value: s, label: titleCase(s) }))} />
          )}
          <Select label="Format" value={filters.format} onChange={(v) => setFilter('format', v)} options={formats.map((f) => ({ value: f, label: prettyFormat(f) ?? f }))} />
          <Select label="Status" value={filters.status} onChange={(v) => setFilter('status', v)} options={STATUSES.map((s) => ({ value: s, label: titleCase(s) }))} />
          <Select label="Sort" value={filters.sort} onChange={(v) => setFilter('sort', v)} options={SORTS} />
        </div>

        {activeCount > 0 && (
          <button
            type="button"
            onClick={() => router.replace(filters.q ? `?q=${encodeURIComponent(filters.q)}` : '?', { scroll: false })}
            className="mt-4 flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.2em] text-[#14151a]/60 hover:text-[#14151a] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" /> Clear filters
          </button>
        )}
      </Panel>

      <Panel className="p-5 sm:p-8" as="div">
        {error ? (
          <EmptyState title="Couldn't load">
            {error}
            <button
              onClick={() => load(1)}
              className="mt-4 block mx-auto rounded-full bg-[#14151a] px-5 py-2.5 text-[11px] font-mono uppercase tracking-[0.2em] text-white cursor-pointer"
            >
              Try again
            </button>
          </EmptyState>
        ) : items.length === 0 && loading ? (
          <CardSkeletonGrid />
        ) : items.length === 0 ? (
          <EmptyState title="No results">Try a different title or fewer filters.</EmptyState>
        ) : (
          <>
            <MediaGrid items={items} />
            {hasNext && (
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={() => load(page + 1)}
                  disabled={loading}
                  className="rounded-full bg-[var(--accent)] px-7 py-3 text-[11px] font-mono uppercase tracking-[0.2em] text-[var(--on-accent)] shadow-lg shadow-black/15 transition hover:brightness-110 disabled:opacity-60 cursor-pointer"
                >
                  {loading ? 'Loading…' : 'Load more'}
                </button>
              </div>
            )}
          </>
        )}
      </Panel>
    </>
  );
}
