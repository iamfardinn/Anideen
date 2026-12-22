'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Heart, Minus, Plus, Trash2 } from 'lucide-react';
import {
  LIST_STATUSES,
  listKey,
  statusLabel,
  useListReady,
  useListStore,
  type ListMedia,
} from '@/lib/list-store';

/**
 * "Add to list" control (AniList's list editor), in the AniDeen style:
 * a dark pill that opens a paper popover with status, progress, score,
 * favourite and remove.
 */
export function ListEditor({ media, compact = false }: { media: ListMedia; compact?: boolean }) {
  const ready = useListReady();
  const key = listKey(media);
  const entry = useListStore((s) => s.entries[key]);
  const isFav = useListStore((s) => Boolean(s.favourites[key]));
  const { upsert, remove, toggleFavourite } = useListStore.getState();
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number; theme: React.CSSProperties } | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const popRef = useRef<HTMLDivElement>(null);

  // The popover is portalled to <body> (panels clip overflow), positioned under the button
  const place = () => {
    const el = wrapRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const width = Math.min(320, window.innerWidth - 24);
    const left = Math.max(12, Math.min(r.left, window.innerWidth - width - 12));
    const below = r.bottom + 8;
    // Flip above when there isn't room below
    const top = below + 470 > window.innerHeight && r.top > 480 ? r.top - 8 - 470 : below;
    setPos({ top, left, theme: themeFrom(el) });
  };

  const toggle = () => {
    if (open) return setOpen(false);
    place();
    setOpen(true);
  };

  // Close on outside click / Escape; follow the button while scrolling
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!wrapRef.current?.contains(t) && !popRef.current?.contains(t)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const onScroll = () => place();
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [open]);

  const unit = media.type === 'MANGA' ? 'ch' : 'ep';

  return (
    <div ref={wrapRef} className="relative flex items-center gap-2">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-haspopup="dialog"
        disabled={!ready}
        className={`flex items-center gap-2 rounded-full bg-[#14151a] text-[11px] ${compact ? 'px-3 py-2' : 'px-5 py-3'} font-mono uppercase tracking-[0.2em] text-white shadow-lg shadow-black/15 transition hover:bg-black disabled:opacity-60 cursor-pointer`}
      >
        {entry ? (
          <>
            <Check className="h-3.5 w-3.5 text-[var(--accent)]" />
            {statusLabel(entry.status, media.type)}
            {entry.progress > 0 && entry.status !== 'COMPLETED' && (
              <span className="text-white/60">
                · {entry.progress}
                {media.total ? `/${media.total}` : ''}
              </span>
            )}
          </>
        ) : (
          <>
            <Plus className="h-3.5 w-3.5" />
            Add to list
          </>
        )}
        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {!compact && <button
        type="button"
        onClick={() => toggleFavourite(media)}
        aria-pressed={isFav}
        aria-label={isFav ? 'Remove from favourites' : 'Add to favourites'}
        disabled={!ready}
        className={`flex h-11 w-11 items-center justify-center rounded-full border transition cursor-pointer ${
          isFav
            ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]'
            : 'border-[#14151a]/20 text-[#14151a] hover:bg-[#14151a] hover:text-white'
        }`}
      >
        <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
      </button>}

      {open && pos && createPortal(
        <div
          ref={popRef}
          role="dialog"
          aria-label={`List entry for ${media.title}`}
          style={{ top: pos.top, left: pos.left, ...pos.theme }}
          className="fixed z-[200] w-[min(320px,calc(100vw-24px))] rounded-[22px] border border-black/5 bg-[#EEECE8] p-4 text-[#14151a] shadow-[0_24px_60px_-12px_rgba(0,0,0,0.45)] animate-[fadeUp_.2s_ease-out]"
        >
          <p className="mb-2 text-[10px] font-mono font-semibold uppercase tracking-[0.25em] text-[#14151a]/55">Status</p>
          <div className="grid grid-cols-2 gap-1.5">
            {LIST_STATUSES.map((s) => {
              const active = entry?.status === s;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => upsert(media, { status: s })}
                  className={`rounded-xl px-3 py-2 text-left text-[11px] font-mono uppercase tracking-[0.12em] transition cursor-pointer ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--on-accent)]'
                      : 'bg-white/60 hover:bg-white'
                  }`}
                >
                  {statusLabel(s, media.type)}
                </button>
              );
            })}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div>
              <p className="mb-1.5 text-[10px] font-mono font-semibold uppercase tracking-[0.25em] text-[#14151a]/55">
                Progress
              </p>
              <div className="flex items-center gap-1 rounded-xl bg-white/70 p-1">
                <button
                  type="button"
                  aria-label={`One ${unit} back`}
                  onClick={() => upsert(media, { progress: (entry?.progress ?? 0) - 1 })}
                  className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-[#14151a] hover:text-white cursor-pointer"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="flex-1 text-center text-sm font-mono font-semibold tabular-nums">
                  {entry?.progress ?? 0}
                  <span className="text-[#14151a]/45">/{media.total ?? '?'}</span>
                </span>
                <button
                  type="button"
                  aria-label={`One ${unit} forward`}
                  onClick={() => upsert(media, { progress: (entry?.progress ?? 0) + 1 })}
                  className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-[#14151a] hover:text-white cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <label className="block">
              <span className="mb-1.5 block text-[10px] font-mono font-semibold uppercase tracking-[0.25em] text-[#14151a]/55">
                Score
              </span>
              <select
                value={entry?.score ?? 0}
                onChange={(e) => upsert(media, { score: Number(e.target.value) })}
                className="h-10 w-full rounded-xl bg-white/70 px-3 text-sm font-mono outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer"
              >
                <option value={0}>—</option>
                {Array.from({ length: 19 }, (_, i) => 10 - i * 0.5).map((v) => (
                  <option key={v} value={v}>
                    {v.toFixed(1)}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="mt-3 block">
            <span className="mb-1.5 block text-[10px] font-mono font-semibold uppercase tracking-[0.25em] text-[#14151a]/55">
              Notes
            </span>
            <textarea
              value={entry?.notes ?? ''}
              onChange={(e) => upsert(media, { notes: e.target.value })}
              rows={2}
              placeholder="Private notes…"
              className="w-full resize-none rounded-xl bg-white/70 px-3 py-2 text-sm outline-none placeholder:text-[#14151a]/35 focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            />
          </label>

          {entry && (
            <button
              type="button"
              onClick={() => {
                remove(key);
                setOpen(false);
              }}
              className="mt-3 flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.2em] text-[#14151a]/55 hover:text-[#b4232f] cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove from list
            </button>
          )}
        </div>,
        document.body,
      )}
    </div>
  );
}

/** Carry the page's accent CSS variables into the portalled popover */
function themeFrom(el: HTMLElement | null): React.CSSProperties {
  if (!el) return {};
  const cs = getComputedStyle(el);
  return {
    '--accent': cs.getPropertyValue('--accent'),
    '--on-accent': cs.getPropertyValue('--on-accent'),
  } as React.CSSProperties;
}