'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Download, Minus, Plus, Star, Upload } from 'lucide-react';
import type { MediaType } from '@/lib/anilist-client';
import {
  LIST_STATUSES,
  listKey,
  statusLabel,
  useListReady,
  useListStore,
  type ListEntry,
  type ListStatus,
} from '@/lib/list-store';
import { ANTON, DarkPanel, EmptyState, Panel, SectionTitle, mediaHref } from '@/components/kit/kit';
import { ListEditor } from '@/components/kit/list-editor';

type Tab = 'ALL' | ListStatus;

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/[0.05] p-4">
      <p className={`${ANTON} text-3xl sm:text-4xl leading-none text-white`}>{value}</p>
      <p className="mt-1.5 text-[10px] font-mono uppercase tracking-[0.2em] text-white/55">{label}</p>
    </div>
  );
}

export function MyListClient() {
  const ready = useListReady();
  const entries = useListStore((s) => s.entries);
  const favourites = useListStore((s) => s.favourites);
  const { upsert, importData } = useListStore.getState();
  const [type, setType] = useState<MediaType>('ANIME');
  const [tab, setTab] = useState<Tab>('ALL');
  const [sort, setSort] = useState<'updated' | 'score' | 'title'>('updated');
  const fileRef = useRef<HTMLInputElement>(null);
  const [importMsg, setImportMsg] = useState<string | null>(null);

  const ofType = useMemo(() => Object.values(entries).filter((e) => e.type === type), [entries, type]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { ALL: ofType.length };
    for (const s of LIST_STATUSES) c[s] = ofType.filter((e) => e.status === s).length;
    return c;
  }, [ofType]);

  const visible = useMemo(() => {
    const list = tab === 'ALL' ? ofType : ofType.filter((e) => e.status === tab);
    return [...list].sort((a, b) =>
      sort === 'score' ? b.score - a.score : sort === 'title' ? a.title.localeCompare(b.title) : b.updatedAt - a.updatedAt,
    );
  }, [ofType, tab, sort]);

  const stats = useMemo(() => {
    const scored = ofType.filter((e) => e.score > 0);
    const units = ofType.reduce((n, e) => n + e.progress, 0);
    const minutes = ofType.reduce((n, e) => n + e.progress * (e.duration ?? 24), 0);
    const genres = new Map<string, number>();
    for (const e of ofType) for (const g of e.genres) genres.set(g, (genres.get(g) ?? 0) + 1);
    return {
      total: ofType.length,
      units,
      days: (minutes / 1440).toFixed(1),
      mean: scored.length ? (scored.reduce((n, e) => n + e.score, 0) / scored.length).toFixed(1) : '—',
      genres: [...genres.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6),
    };
  }, [ofType]);

  const favList = Object.values(favourites).filter((f) => f.type === type);

  const exportList = () => {
    const blob = new Blob([JSON.stringify({ app: 'anideen', version: 1, entries, favourites }, null, 2)], {
      type: 'application/json',
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'anideen-list.json';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const onImport = async (file: File) => {
    try {
      const data = JSON.parse(await file.text());
      if (data?.app !== 'anideen' || typeof data.entries !== 'object') throw new Error('Not an AniDeen list file');
      importData({ entries: data.entries, favourites: data.favourites });
      setImportMsg(`Imported ${Object.keys(data.entries).length} entries`);
    } catch (e) {
      setImportMsg(e instanceof Error ? e.message : 'Import failed');
    }
  };

  if (!ready) return <Panel className="h-96 animate-pulse" as="div">{null}</Panel>;

  const noun = type === 'MANGA' ? 'chapters read' : 'episodes watched';

  return (
    <>
      {/* Type switch + tools */}
      <Panel className="p-4 sm:p-6" as="div">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex rounded-full bg-white/60 p-1">
            {(['ANIME', 'MANGA'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setType(t);
                  setTab('ALL');
                }}
                aria-pressed={type === t}
                className={`rounded-full px-5 py-2 text-[11px] font-mono uppercase tracking-[0.2em] transition cursor-pointer ${
                  type === t ? 'bg-[#14151a] text-white' : 'text-[#14151a]/65 hover:text-[#14151a]'
                }`}
              >
                {t === 'ANIME' ? 'Anime list' : 'Manga list'}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={exportList}
              className="flex items-center gap-2 rounded-full border border-[#14151a]/15 bg-white/60 px-4 py-2 text-[11px] font-mono uppercase tracking-[0.18em] transition hover:bg-[#14151a] hover:text-white cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" /> Export
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex items-center gap-2 rounded-full border border-[#14151a]/15 bg-white/60 px-4 py-2 text-[11px] font-mono uppercase tracking-[0.18em] transition hover:bg-[#14151a] hover:text-white cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" /> Import
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onImport(f);
                e.target.value = '';
              }}
            />
          </div>
        </div>
        {importMsg && <p className="mt-3 text-[11px] font-mono uppercase tracking-[0.15em] text-[#14151a]/60">{importMsg}</p>}
      </Panel>

      <div className="grid gap-3 sm:gap-4 lg:grid-cols-[1fr_340px]">
        {/* List */}
        <Panel className="p-4 sm:p-8" as="div">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <nav className="flex flex-wrap gap-1.5" aria-label="List status">
              {(['ALL', ...LIST_STATUSES] as Tab[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTab(t)}
                  aria-pressed={tab === t}
                  className={`rounded-full border px-3.5 py-1.5 text-[10px] font-mono uppercase tracking-[0.15em] transition cursor-pointer ${
                    tab === t
                      ? 'border-[#14151a] bg-[#14151a] text-white'
                      : 'border-[#14151a]/12 bg-white/55 text-[#14151a]/70 hover:border-[#14151a]'
                  }`}
                >
                  {t === 'ALL' ? 'All' : statusLabel(t, type)} <span className="opacity-60">{counts[t]}</span>
                </button>
              ))}
            </nav>
            <label className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.2em] text-[#14151a]/55">
              Sort
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as typeof sort)}
                className="rounded-lg bg-white/70 px-2 py-1.5 text-[11px] text-[#14151a] outline-none cursor-pointer"
              >
                <option value="updated">Last updated</option>
                <option value="score">Score</option>
                <option value="title">Title</option>
              </select>
            </label>
          </div>

          {visible.length === 0 ? (
            <EmptyState title={ofType.length === 0 ? 'Your list is empty' : 'Nothing here'}>
              {ofType.length === 0 ? (
                <>
                  Open any {type === 'MANGA' ? 'manga' : 'anime'} and press <strong>Add to list</strong>.{' '}
                  <Link href={type === 'MANGA' ? '/search/manga' : '/search/anime'} className="underline decoration-[var(--accent)] decoration-2">
                    Browse the catalogue
                  </Link>
                </>
              ) : (
                'No entries with this status.'
              )}
            </EmptyState>
          ) : (
            <ul className="flex flex-col gap-2">
              {visible.map((e) => (
                <Row key={listKey(e)} entry={e} onStep={(by) => upsert(e, { progress: e.progress + by })} />
              ))}
            </ul>
          )}
        </Panel>

        {/* Stats + favourites */}
        <div className="flex flex-col gap-3 sm:gap-4">
          <DarkPanel className="p-5 sm:p-6">
            <SectionTitle eyebrow="Your stats" title="Overview" dark />
            <div className="grid grid-cols-2 gap-2">
              <Stat label="Entries" value={String(stats.total)} />
              <Stat label={noun} value={stats.units.toLocaleString()} />
              {type === 'ANIME' && <Stat label="Days watched" value={stats.days} />}
              <Stat label="Mean score" value={stats.mean} />
            </div>
            {stats.genres.length > 0 && (
              <div className="mt-5">
                <p className="mb-2 text-[10px] font-mono uppercase tracking-[0.25em] text-white/50">Top genres</p>
                <ul className="flex flex-col gap-1.5">
                  {stats.genres.map(([g, n]) => (
                    <li key={g} className="relative overflow-hidden rounded-xl bg-white/[0.05] px-3 py-2 text-[12px] text-white">
                      <span
                        className="absolute inset-y-0 left-0 bg-[var(--accent)]/30"
                        style={{ width: `${(n / stats.genres[0][1]) * 100}%` }}
                        aria-hidden="true"
                      />
                      <span className="relative flex justify-between">
                        <span>{g}</span>
                        <span className="font-mono text-white/60">{n}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </DarkPanel>

          <Panel className="p-5 sm:p-6" as="div">
            <SectionTitle eyebrow="Hearted" title="Favourites" />
            {favList.length === 0 ? (
              <p className="text-sm text-[#14151a]/60">Tap the heart on any title to save it here.</p>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {favList.map((f) => (
                  <Link key={listKey(f)} href={mediaHref(f)} title={f.title} className="block aspect-[2/3] overflow-hidden rounded-xl transition hover:-translate-y-0.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={f.cover} alt={f.title} className="h-full w-full object-cover" />
                  </Link>
                ))}
              </div>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}

function Row({ entry: e, onStep }: { entry: ListEntry; onStep: (by: number) => void }) {
  const pct = e.total ? (e.progress / e.total) * 100 : 0;
  return (
    <li className="flex flex-wrap items-center gap-3 sm:gap-4 rounded-2xl bg-white/60 p-2.5 pr-3 sm:pr-4">
      <Link href={mediaHref(e)} className="shrink-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={e.cover} alt="" className="h-16 w-11 rounded-lg object-cover" />
      </Link>
      <div className="min-w-0 flex-1 basis-40">
        <Link href={mediaHref(e)} className="block truncate text-sm sm:text-[15px] font-bold hover:text-[var(--accent-ink)]">
          {e.title}
        </Link>
        <p className="text-[10px] font-mono uppercase tracking-[0.15em] text-[#14151a]/55">
          {statusLabel(e.status, e.type)} · {e.format}
        </p>
        <div className="mt-1.5 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-[#14151a]/10">
          <div className="h-full rounded-full bg-[var(--accent)]" style={{ width: `${pct}%` }} />
        </div>
      </div>
      <div className="flex items-center gap-1 rounded-xl bg-white/80 p-1">
        <button type="button" aria-label="Decrease progress" onClick={() => onStep(-1)} className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-[#14151a] hover:text-white cursor-pointer">
          <Minus className="h-3 w-3" />
        </button>
        <span className="min-w-[52px] text-center text-[12px] font-mono font-semibold tabular-nums">
          {e.progress}
          <span className="text-[#14151a]/45">/{e.total ?? '?'}</span>
        </span>
        <button type="button" aria-label="Increase progress" onClick={() => onStep(1)} className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-[#14151a] hover:text-white cursor-pointer">
          <Plus className="h-3 w-3" />
        </button>
      </div>
      <span className="flex w-14 items-center justify-end gap-1 text-[12px] font-mono font-bold">
        {e.score > 0 ? (
          <>
            <Star className="h-3 w-3 fill-[var(--accent)] text-[var(--accent)]" />
            {e.score.toFixed(1)}
          </>
        ) : (
          <span className="text-[#14151a]/35">—</span>
        )}
      </span>
      <ListEditor media={e} compact />
    </li>
  );
}
