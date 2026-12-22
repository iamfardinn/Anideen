'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { gql, MEDIA_CARD_FIELDS, toCard, type MediaCardData } from '@/lib/anilist-client';
import { ANTON, EmptyState, Panel, mediaHref } from '@/components/kit/kit';
import { useNow } from '@/components/media/countdown';

const QUERY = `
  query ($from: Int, $to: Int, $page: Int) {
    Page(page: $page, perPage: 50) {
      pageInfo { hasNextPage }
      airingSchedules(airingAt_greater: $from, airingAt_lesser: $to, sort: TIME) {
        id airingAt episode
        media { isAdult ${MEDIA_CARD_FIELDS} }
      }
    }
  }
`;

interface Slot {
  id: number;
  airingAt: number;
  episode: number;
  media: MediaCardData;
}

const DAY_MS = 86_400_000;

export function ScheduleClient() {
  const now = useNow();
  // Window: start of today (local) → 7 days ahead
  const start = now ? new Date(new Date(now).setHours(0, 0, 0, 0)).getTime() : 0;

  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [day, setDay] = useState(0);

  useEffect(() => {
    if (!start) return;
    let cancelled = false;
    (async () => {
      try {
        const out: Slot[] = [];
        for (let page = 1; page <= 6; page++) {
          const data = await gql(QUERY, { from: Math.floor(start / 1000), to: Math.floor((start + 7 * DAY_MS) / 1000), page });
          for (const s of data.Page.airingSchedules) {
            if (s.media && !s.media.isAdult) out.push({ id: s.id, airingAt: s.airingAt, episode: s.episode, media: toCard(s.media) });
          }
          if (!data.Page.pageInfo.hasNextPage) break;
        }
        if (!cancelled) setSlots(out);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Failed to load');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [start]);

  const days = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const from = start + i * DAY_MS;
        const date = new Date(from);
        return {
          i,
          weekday: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : date.toLocaleDateString(undefined, { weekday: 'long' }),
          date: date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
          items: (slots ?? []).filter((s) => s.airingAt * 1000 >= from && s.airingAt * 1000 < from + DAY_MS),
        };
      }),
    [slots, start],
  );

  if (!now) return <Panel className="h-96 animate-pulse" as="div">{null}</Panel>;

  const active = days[day];

  return (
    <>
      <Panel className="p-3 sm:p-4" as="div">
        <nav className="grid grid-cols-4 gap-2 sm:grid-cols-7" aria-label="Days">
          {days.map((d) => (
            <button
              key={d.i}
              type="button"
              onClick={() => setDay(d.i)}
              aria-pressed={d.i === day}
              className={`flex flex-col items-center rounded-2xl px-2 py-3 transition cursor-pointer ${
                d.i === day ? 'bg-[#14151a] text-white' : 'bg-white/55 hover:bg-white'
              }`}
            >
              <span className="text-[10px] font-mono uppercase tracking-[0.15em] opacity-70">{d.date}</span>
              <span className={`${ANTON} mt-1 text-lg uppercase leading-none truncate max-w-full`}>{d.weekday}</span>
              {slots && (
                <span className={`mt-1 text-[10px] font-mono ${d.i === day ? 'text-[var(--accent)]' : 'text-[#14151a]/50'}`}>
                  {d.items.length} eps
                </span>
              )}
            </button>
          ))}
        </nav>
      </Panel>

      <Panel className="p-3 sm:p-6" as="div">
        {error ? (
          <EmptyState title="Couldn't load">{error}</EmptyState>
        ) : !slots ? (
          <div className="flex flex-col gap-2" aria-hidden="true">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="h-20 animate-pulse rounded-2xl bg-[#14151a]/[0.06]" />
            ))}
          </div>
        ) : active.items.length === 0 ? (
          <EmptyState title="No episodes">Nothing scheduled on AniList for this day.</EmptyState>
        ) : (
          <ol className="flex flex-col gap-2">
            {active.items.map((s) => {
              const aired = s.airingAt * 1000 <= now;
              return (
                <li key={s.id}>
                  <Link
                    href={mediaHref(s.media)}
                    className={`group flex items-center gap-3 sm:gap-5 rounded-2xl px-3 py-2.5 sm:px-5 transition ${
                      aired ? 'bg-white/35 opacity-70 hover:opacity-100' : 'bg-white/60 hover:bg-white'
                    }`}
                  >
                    <span className={`${ANTON} w-[4.5rem] sm:w-24 shrink-0 whitespace-nowrap text-lg sm:text-2xl tabular-nums`}>
                      {new Date(s.airingAt * 1000).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={s.media.cover} alt="" loading="lazy" className="h-14 w-10 shrink-0 rounded-lg object-cover" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm sm:text-[15px] font-bold group-hover:text-[var(--accent-ink)]">
                        {s.media.title}
                      </span>
                      <span className="text-[10px] font-mono uppercase tracking-[0.15em] text-[#14151a]/55">
                        {s.media.format}
                        {s.media.episodes ? ` · ${s.media.episodes} eps` : ''}
                      </span>
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-mono font-bold uppercase tracking-wide ${
                        aired ? 'bg-[#14151a]/10 text-[#14151a]/60' : 'bg-[var(--accent)] text-[var(--on-accent)]'
                      }`}
                    >
                      EP {s.episode}
                      {aired && ' · aired'}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        )}
      </Panel>
    </>
  );
}
