'use client';

import { useSyncExternalStore } from 'react';

// Ticks every 30s. Server snapshot is 0, so time is only ever read in the
// browser (Next 16 forbids reading the clock during prerender).
const TICK = 30_000;
const subscribe = (cb: () => void) => {
  const t = setInterval(cb, TICK);
  return () => clearInterval(t);
};
const getNow = () => Math.floor(Date.now() / TICK) * TICK;

export function useNow() {
  return useSyncExternalStore(subscribe, getNow, () => 0);
}

/** Live "airs in 2d 4h 12m". */
export function Countdown({ airingAt, className = '' }: { airingAt: number; className?: string }) {
  const now = useNow();
  if (!now) return <p className={`mt-2 h-5 ${className}`} />;

  const secs = Math.max(0, airingAt - Math.floor(now / 1000));
  const d = Math.floor(secs / 86400);
  const h = Math.floor((secs % 86400) / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const when = new Date(airingAt * 1000).toLocaleString(undefined, {
    weekday: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });

  return (
    <p className={`mt-2 text-[12px] font-mono uppercase tracking-[0.15em] ${className}`}>
      {secs === 0 ? 'Airing now' : `Airs in ${d ? `${d}d ` : ''}${h}h ${m}m`} · {when}
    </p>
  );
}
