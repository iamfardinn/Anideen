import type { ReactNode } from 'react';
import { Heart } from 'lucide-react';
import { ANTON, Panel } from '@/components/kit/kit';

// The split light/dark profile layout from the Gojo reference, reused for
// character and staff pages.

export function ProfileHero({
  firstName,
  fullName,
  native,
  image,
  favourites,
  aboutLabel = 'About profile:',
  bio,
  stats,
  aside,
  footer,
}: {
  firstName: string;
  fullName: string;
  native: string | null;
  image: string;
  favourites: number;
  aboutLabel?: string;
  bio: string;
  stats: [string, ReactNode][];
  aside?: ReactNode;
  footer?: ReactNode;
}) {
  const rows = stats.filter(([, v]) => v !== null && v !== undefined && v !== '');
  return (
    <div className="grid gap-3 sm:gap-4 lg:grid-cols-[1.4fr_1fr]">
      <Panel className="min-h-[560px] lg:min-h-[640px]" as="div">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image}
          alt={fullName}
          className="absolute right-0 bottom-0 h-[70%] sm:h-[92%] w-auto max-w-[75%] sm:max-w-[52%] object-cover object-top opacity-35 sm:opacity-100 [mask-image:linear-gradient(to_left,black_55%,transparent),linear-gradient(to_top,transparent,black_18%)] [mask-composite:intersect] [-webkit-mask-composite:source-in]"
        />
        <div className="relative flex min-h-[560px] lg:min-h-[640px] flex-col gap-5 p-6 pt-8 sm:p-10 sm:max-w-[54%]">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[var(--accent)] text-[var(--on-accent)]">
              <Heart className="h-3.5 w-3.5 fill-current" />
            </span>
            <span className="rounded-md bg-[#14151a]/10 px-3 py-1.5 text-[11px] font-mono uppercase tracking-[0.2em]">
              {favourites.toLocaleString()} fans
            </span>
          </div>

          <h1 className={`${ANTON} text-[clamp(3rem,7vw,6.5rem)] uppercase leading-[0.88] break-words`}>{firstName}</h1>

          <p className="w-fit max-w-full bg-gradient-to-r from-[#14151a] to-[#14151a]/70 px-3 py-1.5 text-sm sm:text-lg uppercase tracking-[0.12em] text-white">
            {fullName}
            {native && (
              <span className="ml-2 font-[family-name:var(--font-noto-jp)] normal-case text-white/70">{native}</span>
            )}
          </p>

          {bio && (
            <div className="flex flex-col gap-2">
              <p className="text-[11px] font-mono font-semibold uppercase tracking-[0.25em]">{aboutLabel}</p>
              <p className="text-[12px] font-mono uppercase leading-relaxed tracking-wide text-[#14151a]/70 line-clamp-[14] whitespace-pre-line">
                {bio}
              </p>
            </div>
          )}

          {footer && <div className="mt-auto pt-4">{footer}</div>}
        </div>
      </Panel>

      <div className="flex flex-col gap-3 sm:gap-4 rounded-[28px] border border-white/[0.06] bg-white/[0.04] p-3 sm:p-4">
        {aside}
        <div className="flex-1 rounded-[22px] bg-[#EEECE8] p-6 text-[#14151a]">
          <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-[#14151a]/50">Base statistic:</p>
          <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 text-[12px] font-mono uppercase tracking-wide">
            {rows.map(([k, v]) => (
              <div key={k} className="min-w-0">
                <dt className="text-[#14151a]/50">{k}</dt>
                <dd className="font-semibold text-[#14151a] break-words">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 flex items-end gap-2 border-t border-[#14151a]/10 pt-4">
            <span className={`${ANTON} text-4xl leading-none text-[var(--accent-ink)]`}>{favourites.toLocaleString()}</span>
            <span className="pb-1 text-[10px] font-mono uppercase tracking-[0.2em] text-[#14151a]/55">Favourites on AniList</span>
          </div>
        </div>
      </div>
    </div>
  );
}
