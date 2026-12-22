'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Heart, Mic2 } from 'lucide-react';
import type { Character } from '@/lib/anilist';
import { MangaTexture } from './manga-texture';

const ANTON = 'font-[family-name:var(--font-anton)]';

interface Props {
  characters: Character[];
  seriesTitle: string;
  seriesImage: string;
  backdrop: string | null;
  overrides?: Record<number, string>;
}

export function CastExplorer({ characters, seriesTitle, seriesImage, backdrop, overrides }: Props) {
  const [activeId, setActiveId] = useState(characters[0]?.id);
  const rowRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  if (characters.length === 0) return null;
  const active = characters.find((c) => c.id === activeId) ?? characters[0];
  const img = (c: Character) => overrides?.[c.id] ?? c.image;

  const scrollRow = (dir: 1 | -1) => {
    const row = rowRef.current;
    if (row) row.scrollBy({ left: dir * row.clientWidth * 0.8, behavior: 'smooth' });
  };

  const select = (c: Character) => {
    setActiveId(c.id);
    // On small screens the profile is below the fold — bring it into view
    if (window.innerWidth < 1024) profileRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const watermark = seriesTitle.replace(/[:!?.]/g, '').split(' ').slice(0, 3).join(' ');

  return (
    <>
      {/* ═════════ Cast cards — "Most popular" panel ═════════ */}
      <section className="px-3 sm:px-6 pb-3 sm:pb-4" aria-labelledby="cast-title">
        <div className="relative isolate overflow-hidden rounded-[28px] bg-[#EEECE8] text-[#14151a]">
          <MangaTexture src={backdrop} strength={0.12} />

          {/* Accent band */}
          <div
            className="absolute left-0 top-0 h-[150px] w-full bg-[var(--accent)] lg:h-full lg:w-[30%]"
            aria-hidden="true"
          >
            {/* Repeated outline names (the "echo" text in the reference) */}
            <div className="absolute inset-x-6 top-24 hidden lg:flex flex-col gap-1 overflow-hidden opacity-30">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className={`${ANTON} text-5xl uppercase leading-none text-transparent whitespace-nowrap [-webkit-text-stroke:1.5px_var(--on-accent)]`}
                >
                  {active.name}
                </span>
              ))}
            </div>
          </div>

          <div className="relative px-6 sm:px-10 lg:px-14 pt-8 pb-10">
            <div className="flex items-start justify-between gap-6">
              <h2
                id="cast-title"
                className={`${ANTON} text-3xl sm:text-4xl uppercase leading-[0.95] text-[var(--on-accent)]`}
              >
                Main
                <br />
                Cast
              </h2>
              {/* Giant series watermark */}
              <p
                className={`${ANTON} hidden md:block flex-1 text-right text-[clamp(3rem,7vw,6.5rem)] uppercase leading-none text-[#14151a]/80 truncate`}
                aria-hidden="true"
              >
                {watermark}
              </p>
            </div>

            {/* Cards row */}
            <div
              ref={rowRef}
              className="mt-8 lg:mt-10 flex gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-6 pt-2 -mx-2 px-2 lg:pl-[6%] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              role="list"
            >
              {characters.map((c) => {
                const selected = c.id === active.id;
                return (
                  <button
                    key={c.id}
                    role="listitem"
                    onClick={() => select(c)}
                    aria-pressed={selected}
                    aria-label={`Show ${c.name}'s profile`}
                    className={`group relative shrink-0 snap-start w-[210px] sm:w-[240px] aspect-[3/4] overflow-hidden rounded-[22px] text-left shadow-[0_18px_40px_-12px_rgba(0,0,0,0.45)] transition-all duration-300 cursor-pointer ${
                      selected
                        ? '-translate-y-2 ring-4 ring-[var(--accent)]'
                        : 'ring-1 ring-black/5 hover:-translate-y-1'
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img(c)}
                      alt=""
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#EEECE8] via-[#EEECE8]/70 via-35% to-transparent to-60%" />
                    <div className="absolute inset-x-0 bottom-0 p-4 pr-14">
                      <p className="text-[9px] font-mono uppercase tracking-[0.2em] text-[var(--accent-ink)]">
                        {c.role === 'MAIN' ? 'Main' : 'Supporting'}
                      </p>
                      <p className="mt-0.5 font-bold leading-tight text-[#14151a] line-clamp-2">{c.name}</p>
                      {c.nativeName && (
                        <p className="mt-0.5 text-[11px] text-[#14151a]/60 truncate">{c.nativeName}</p>
                      )}
                    </div>
                    <span className="absolute bottom-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-[#14151a] text-white transition-transform group-hover:translate-x-0.5">
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => scrollRow(-1)}
                aria-label="Scroll cast left"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#14151a]/15 bg-white/70 text-[#14151a] transition hover:bg-[#14151a] hover:text-white cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => scrollRow(1)}
                aria-label="Scroll cast right"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#14151a]/15 bg-white/70 text-[#14151a] transition hover:bg-[#14151a] hover:text-white cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ═════════ Character profile — split light/dark panels ═════════ */}
      <section
        ref={profileRef}
        className="px-3 sm:px-6 pb-6 scroll-mt-20"
        aria-label={`${active.name} profile`}
      >
        <div className="grid gap-3 sm:gap-4 lg:grid-cols-[1.4fr_1fr]">
          {/* Left: light profile panel */}
          <div
            key={active.id}
            className="relative isolate overflow-hidden rounded-[28px] bg-[#EEECE8] text-[#14151a] min-h-[560px] lg:min-h-[640px] animate-[fadeUp_.45s_ease-out]"
          >
            {/* Character portrait, edges faded into the paper */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={img(active)}
              alt={active.name}
              className="absolute right-0 bottom-0 h-[70%] sm:h-[92%] w-auto max-w-[75%] sm:max-w-[52%] object-cover object-top opacity-35 sm:opacity-100 [mask-image:linear-gradient(to_left,black_55%,transparent),linear-gradient(to_top,transparent,black_18%)] [mask-composite:intersect] [-webkit-mask-composite:source-in]"
            />

            <div className="relative flex h-full flex-col gap-5 p-6 sm:p-10 sm:max-w-[54%]">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[var(--accent)] text-[var(--on-accent)]">
                  <Heart className="h-3.5 w-3.5 fill-current" />
                </span>
                <span className="rounded-md bg-[#14151a]/10 px-3 py-1.5 text-[11px] font-mono uppercase tracking-[0.2em]">
                  {active.favourites.toLocaleString()} fans
                </span>
              </div>

              <h3 className={`${ANTON} text-[clamp(3rem,7vw,6rem)] uppercase leading-[0.88] break-words`}>
                {active.name.split(' ')[0]}
              </h3>

              <p className="w-fit max-w-full bg-gradient-to-r from-[#14151a] to-[#14151a]/70 px-3 py-1.5 text-sm sm:text-lg uppercase tracking-[0.12em] text-white truncate">
                {active.name}
                {active.nativeName && (
                  <span className="ml-2 font-[family-name:var(--font-noto-jp)] normal-case text-white/70">
                    {active.nativeName}
                  </span>
                )}
              </p>

              {active.bio && (
                <div className="flex flex-col gap-2">
                  <p className="text-[11px] font-mono font-semibold uppercase tracking-[0.25em]">About profile:</p>
                  <p className="text-[12px] font-mono uppercase leading-relaxed tracking-wide text-[#14151a]/70 line-clamp-[9] whitespace-pre-line">
                    {active.bio}
                  </p>
                </div>
              )}

              <Link
                href={`/character/${active.id}`}
                className="group flex w-fit items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] underline decoration-[var(--accent)] decoration-2 underline-offset-4 hover:text-[var(--accent-ink)]"
              >
                Full profile
                <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>

              {active.voiceActor && (
                <div className="mt-auto flex items-center gap-3 pt-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#14151a] text-white">
                    <Mic2 className="h-4 w-4" />
                  </span>
                  <span className="rounded-full bg-gradient-to-r from-[#14151a] to-[var(--accent)] px-4 py-2.5 text-[10px] font-mono uppercase tracking-[0.18em] text-white">
                    CV · {active.voiceActor}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Right: dark panel — series card + base statistics */}
          <div className="flex flex-col gap-3 sm:gap-4 rounded-[28px] bg-white/[0.04] border border-white/[0.06] p-3 sm:p-4">
            <div className="relative h-48 sm:h-56 overflow-hidden rounded-[22px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={seriesImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <span className="absolute left-4 top-4 rounded-full border border-white/40 bg-black/30 px-3 py-1 text-[10px] font-mono uppercase tracking-[0.2em] text-white backdrop-blur">
                {seriesTitle}
              </span>
              <span className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/40 text-white">
                <ArrowUpRight className="h-4 w-4" />
              </span>
              <p className="absolute bottom-4 left-4 right-4 text-sm font-mono uppercase tracking-[0.12em] text-white">
                {active.name} × {seriesTitle}
              </p>
            </div>

            <div className="flex-1 rounded-[22px] bg-[#EEECE8] p-6 text-[#14151a]">
              <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-[#14151a]/50">Base statistic:</p>
              <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 text-[12px] font-mono uppercase tracking-wide">
                {[
                  ['Role', active.role === 'MAIN' ? 'Main' : 'Supporting'],
                  ['Age', active.age],
                  ['Gender', active.gender],
                  ['Birthday', active.birthday],
                  ['Blood type', active.bloodType],
                  ...active.facts.map((f) => [f.label, f.value]),
                ]
                  .filter(([, v]) => v)
                  .slice(0, 12)
                  .map(([k, v]) => (
                    <div key={k} className="min-w-0">
                      <dt className="text-[#14151a]/50">{k}</dt>
                      <dd className="font-semibold text-[#14151a] break-words">{v}</dd>
                    </div>
                  ))}
              </dl>
              <div className="mt-6 flex items-end gap-2 border-t border-[#14151a]/10 pt-4">
                <span className={`${ANTON} text-4xl leading-none text-[var(--accent-ink)]`}>
                  {active.favourites.toLocaleString()}
                </span>
                <span className="pb-1 text-[10px] font-mono uppercase tracking-[0.2em] text-[#14151a]/55">
                  Favourites on AniList
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
