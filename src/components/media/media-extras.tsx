import Link from 'next/link';
import { ArrowUpRight, Clock, Crown, Flame, Star, ThumbsUp } from 'lucide-react';
import type { AnimeDetail, MediaExtras } from '@/lib/anilist';
import { ANTON, DarkPanel, MediaCard, Panel, SectionTitle } from '@/components/kit/kit';
import { Countdown } from './countdown';

// Everything below the hero + cast on a media page. AniList's "Overview"
// information, laid out in the AniDeen panel language.

const STATUS_COLORS: Record<string, string> = {
  CURRENT: 'var(--accent)',
  PLANNING: '#3b82f6',
  COMPLETED: '#14151a',
  PAUSED: '#eab308',
  DROPPED: '#9ca3af',
};
const STATUS_LABEL: Record<string, string> = {
  CURRENT: 'Watching',
  PLANNING: 'Planning',
  COMPLETED: 'Completed',
  PAUSED: 'Paused',
  DROPPED: 'Dropped',
};

function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  if (children === null || children === undefined || children === '') return null;
  return (
    <div className="min-w-0">
      <dt className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#14151a]/50">{label}</dt>
      <dd className="mt-0.5 text-[13px] font-semibold text-[#14151a] break-words">{children}</dd>
    </div>
  );
}

export function MediaExtrasView({ anime, extras }: { anime: AnimeDetail; extras: MediaExtras }) {
  const isManga = anime.type === 'MANGA';
  const streaming = extras.links.filter((l) => l.type === 'STREAMING');
  const otherLinks = extras.links.filter((l) => l.type !== 'STREAMING');
  const totalScores = extras.scoreDistribution.reduce((a, b) => a + b.amount, 0);
  const maxScore = Math.max(1, ...extras.scoreDistribution.map((s) => s.amount));
  const totalStatus = extras.statusDistribution.reduce((a, b) => a + b.amount, 0);
  const visibleTags = extras.tags.filter((t) => !t.spoiler).slice(0, 14);

  return (
    <div className="flex flex-col gap-3 sm:gap-4 px-3 sm:px-6 pb-6">
      {/* ═════ Info sheet + where to watch + tags ═════ */}
      <div className="grid gap-3 sm:gap-4 lg:grid-cols-[1.25fr_1fr]">
        <Panel className="p-6 sm:p-10" texture={null}>
          <SectionTitle eyebrow="Details" title="Information" />
          <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
            <InfoRow label="Format">{anime.format}</InfoRow>
            {isManga ? (
              <>
                <InfoRow label="Chapters">{anime.chapters}</InfoRow>
                <InfoRow label="Volumes">{anime.volumes}</InfoRow>
              </>
            ) : (
              <>
                <InfoRow label="Episodes">{anime.episodes}</InfoRow>
                <InfoRow label="Duration">{anime.duration && `${anime.duration} mins`}</InfoRow>
              </>
            )}
            <InfoRow label="Status">{anime.status}</InfoRow>
            <InfoRow label="Start date">{extras.startDate}</InfoRow>
            <InfoRow label="End date">{extras.endDate}</InfoRow>
            {!isManga && <InfoRow label="Season">{anime.season && anime.year ? `${anime.season} ${anime.year}` : null}</InfoRow>}
            <InfoRow label="Average score">{anime.score && `${Math.round(anime.score * 10)}%`}</InfoRow>
            <InfoRow label="Mean score">{extras.meanScore && `${Math.round(extras.meanScore * 10)}%`}</InfoRow>
            <InfoRow label="Popularity">{anime.popularity.toLocaleString()}</InfoRow>
            <InfoRow label="Favourites">{anime.favourites.toLocaleString()}</InfoRow>
            <InfoRow label="Source">{extras.source && extras.source.charAt(0) + extras.source.slice(1).toLowerCase()}</InfoRow>
            <InfoRow label="Hashtag">{extras.hashtag}</InfoRow>
            <InfoRow label="Romaji">{extras.romaji}</InfoRow>
            <InfoRow label="Native">{extras.native}</InfoRow>
            {extras.studios.length > 0 && (
              <InfoRow label={isManga ? 'Publishers' : 'Studios'}>
                {extras.studios.map((s, i) => (
                  <span key={s.id}>
                    {i > 0 && ', '}
                    <Link href={`/studio/${s.id}`} className="underline decoration-[var(--accent)] decoration-2 underline-offset-2 hover:text-[var(--accent-ink)]">
                      {s.name}
                    </Link>
                  </span>
                ))}
              </InfoRow>
            )}
            {extras.synonyms.length > 0 && <InfoRow label="Synonyms">{extras.synonyms.slice(0, 3).join(' · ')}</InfoRow>}
          </dl>
        </Panel>

        <div className="flex flex-col gap-3 sm:gap-4">
          {extras.nextEpisode && (
            <div className="relative overflow-hidden rounded-[28px] bg-[var(--accent)] p-6 sm:p-8 text-[var(--on-accent)]">
              <p className="text-[10px] font-mono font-semibold uppercase tracking-[0.3em] opacity-80">Next episode</p>
              <p className={`${ANTON} mt-2 text-5xl uppercase leading-none`}>EP {extras.nextEpisode.episode}</p>
              <Countdown airingAt={extras.nextEpisode.airingAt} />
              <Clock className="absolute -right-6 -bottom-6 h-40 w-40 opacity-15" aria-hidden="true" />
            </div>
          )}

          <Panel className="p-6 sm:p-8" id="where-to-watch" texture={null}>
            <SectionTitle eyebrow="Official" title={isManga ? 'Where to read' : 'Where to watch'} />
            {streaming.length === 0 && otherLinks.length === 0 ? (
              <p className="text-sm text-[#14151a]/60">No official links listed on AniList yet.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {[...streaming, ...otherLinks].slice(0, 10).map((l) => (
                  <a
                    key={l.url}
                    href={l.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-2 rounded-full border border-[#14151a]/12 bg-white/70 py-1.5 pl-1.5 pr-3.5 text-[12px] font-semibold transition hover:border-[#14151a] hover:bg-[#14151a] hover:text-white"
                  >
                    <span
                      className="flex h-7 w-7 items-center justify-center rounded-full"
                      style={{ backgroundColor: l.color ?? '#14151a' }}
                    >
                      {l.icon ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={l.icon} alt="" className="h-4 w-4" />
                      ) : (
                        <ArrowUpRight className="h-3.5 w-3.5 text-white" />
                      )}
                    </span>
                    {l.site}
                  </a>
                ))}
              </div>
            )}
          </Panel>

          {visibleTags.length > 0 && (
            <Panel className="p-6 sm:p-8" texture={null}>
              <SectionTitle eyebrow="Themes" title="Tags" />
              <ul className="grid gap-2 sm:grid-cols-2">
                {visibleTags.map((t) => (
                  <li key={t.name} className="relative overflow-hidden rounded-xl bg-white/60 px-3 py-2">
                    <span
                      className="absolute inset-y-0 left-0 bg-[var(--accent)]/20"
                      style={{ width: `${t.rank}%` }}
                      aria-hidden="true"
                    />
                    <span className="relative flex justify-between gap-2 text-[12px]">
                      <span className="font-semibold truncate">{t.name}</span>
                      <span className="font-mono text-[#14151a]/55">{t.rank}%</span>
                    </span>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>
      </div>

      {/* ═════ Relations ═════ */}
      {extras.relations.length > 0 && (
        <Panel className="p-6 sm:p-10" texture={null}>
          <SectionTitle eyebrow="Franchise" title="Relations" />
          <div className="flex gap-4 overflow-x-auto snap-x pb-2 [scrollbar-width:thin]">
            {extras.relations.map((r) => (
              <div key={`${r.relation}-${r.media.id}`} className="w-[150px] sm:w-[170px] shrink-0 snap-start">
                <p className="mb-2 truncate text-[10px] font-mono font-semibold uppercase tracking-[0.2em] text-[var(--accent-ink)]">
                  {r.relation}
                </p>
                <MediaCard media={r.media} />
              </div>
            ))}
          </div>
        </Panel>
      )}

      {/* ═════ Stats ═════ */}
      {(totalScores > 0 || extras.rankings.length > 0) && (
        <div className="grid gap-3 sm:gap-4 lg:grid-cols-[1.4fr_1fr]">
          <Panel className="p-6 sm:p-10" texture={null}>
            <SectionTitle eyebrow="Community" title="Score distribution" />
            {totalScores > 0 && (
              <div className="flex h-48 items-end gap-1.5 sm:gap-2" role="img" aria-label="Score distribution chart">
                {extras.scoreDistribution.map((s) => (
                  <div key={s.score} className="group flex flex-1 flex-col items-center gap-2">
                    <span className="text-[9px] font-mono text-[#14151a]/0 group-hover:text-[#14151a]/70 transition-colors">
                      {s.amount.toLocaleString()}
                    </span>
                    <div
                      className="w-full rounded-t-lg transition-all"
                      style={{
                        height: `${Math.max(3, (s.amount / maxScore) * 140)}px`,
                        backgroundColor: 'var(--accent)',
                        opacity: 0.35 + (s.score / 100) * 0.65,
                      }}
                    />
                    <span className="text-[10px] font-mono text-[#14151a]/55">{s.score}</span>
                  </div>
                ))}
              </div>
            )}

            {totalStatus > 0 && (
              <div className="mt-8">
                <p className="mb-3 text-[10px] font-mono font-semibold uppercase tracking-[0.25em] text-[#14151a]/55">
                  Status distribution
                </p>
                <div className="flex h-3 overflow-hidden rounded-full bg-white/60">
                  {extras.statusDistribution.map((s) => (
                    <div
                      key={s.status}
                      style={{ width: `${(s.amount / totalStatus) * 100}%`, backgroundColor: STATUS_COLORS[s.status] }}
                      title={`${STATUS_LABEL[s.status]}: ${s.amount.toLocaleString()}`}
                    />
                  ))}
                </div>
                <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                  {extras.statusDistribution.map((s) => (
                    <li key={s.status} className="flex items-center gap-2 text-[11px] font-mono">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: STATUS_COLORS[s.status] }} />
                      <span className="uppercase tracking-wide text-[#14151a]/60">
                        {isManga && s.status === 'CURRENT' ? 'Reading' : STATUS_LABEL[s.status]}
                      </span>
                      <span className="font-semibold">{s.amount.toLocaleString()}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Panel>

          {extras.rankings.length > 0 && (
            <DarkPanel className="p-6 sm:p-8">
              <SectionTitle eyebrow="Leaderboards" title="Rankings" dark />
              <ul className="flex flex-col gap-2">
                {extras.rankings.slice(0, 6).map((r) => (
                  <li
                    key={`${r.context}-${r.year}-${r.season}`}
                    className="flex items-center gap-4 rounded-2xl bg-white/[0.05] px-4 py-3 text-white"
                  >
                    {r.context.includes('rated') ? (
                      <Star className="h-4 w-4 shrink-0 fill-[var(--accent)] text-[var(--accent)]" />
                    ) : (
                      <Crown className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                    )}
                    <span className={`${ANTON} text-2xl leading-none`}>#{r.rank}</span>
                    <span className="text-[11px] font-mono uppercase tracking-[0.12em] text-white/70">
                      {r.context}
                      {!r.allTime && [r.season && ` ${r.season.toLowerCase()}`, r.year && ` ${r.year}`].filter(Boolean).join('')}
                    </span>
                  </li>
                ))}
              </ul>
            </DarkPanel>
          )}
        </div>
      )}

      {/* ═════ Episodes ═════ */}
      {extras.episodes.length > 0 && (
        <Panel className="p-6 sm:p-10" texture={null}>
          <SectionTitle eyebrow={`Streaming on ${extras.episodes[0].site}`} title="Episodes" />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {extras.episodes.map((ep) => (
              <a
                key={ep.url}
                href={ep.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative aspect-video overflow-hidden rounded-[18px] bg-[#14151a]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={ep.thumbnail} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-90 transition group-hover:scale-105 group-hover:opacity-100" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                <p className="absolute inset-x-0 bottom-0 p-3 text-[12px] font-semibold leading-snug text-white line-clamp-2">
                  {ep.title}
                </p>
                <ArrowUpRight className="absolute right-3 top-3 h-4 w-4 text-white opacity-0 transition group-hover:opacity-100" />
              </a>
            ))}
          </div>
        </Panel>
      )}

      {/* ═════ Staff ═════ */}
      {extras.staff.length > 0 && (
        <Panel className="p-6 sm:p-10" texture={null}>
          <SectionTitle eyebrow="Production" title="Staff" />
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {extras.staff.map((s) => (
              <li key={`${s.id}-${s.role}`}>
                <Link
                  href={`/staff/${s.id}`}
                  className="group flex items-center gap-3 rounded-2xl bg-white/60 p-2 pr-4 transition hover:bg-white"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.image} alt="" loading="lazy" className="h-16 w-12 shrink-0 rounded-xl object-cover" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold group-hover:text-[var(--accent-ink)]">{s.name}</span>
                    <span className="block truncate text-[10px] font-mono uppercase tracking-[0.12em] text-[#14151a]/55">
                      {s.role}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      {/* ═════ Recommendations ═════ */}
      {extras.recommendations.length > 0 && (
        <Panel className="p-6 sm:p-10" texture={null}>
          <SectionTitle eyebrow="If you liked this" title="Recommendations" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-6">
            {extras.recommendations.map((m) => (
              <MediaCard key={m.id} media={m} />
            ))}
          </div>
        </Panel>
      )}

      {/* ═════ Reviews ═════ */}
      {extras.reviews.length > 0 && (
        <DarkPanel className="p-6 sm:p-10">
          <SectionTitle eyebrow="Community" title="Reviews" dark />
          <div className="grid gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-3">
            {extras.reviews.map((r) => (
              <Link
                key={r.id}
                href={`/review/${r.id}`}
                className="group flex flex-col gap-4 rounded-[22px] bg-[#EEECE8] p-5 text-[#14151a] transition hover:-translate-y-1"
              >
                <div className="flex items-center gap-3">
                  {r.user.avatar && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={r.user.avatar} alt="" className="h-9 w-9 rounded-full object-cover" />
                  )}
                  <span className="min-w-0 flex-1 truncate text-sm font-bold">{r.user.name}</span>
                  <span className={`${ANTON} rounded-lg bg-[var(--accent)] px-2 py-1 text-lg leading-none text-[var(--on-accent)]`}>
                    {r.score}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-[#14151a]/75 line-clamp-4">&ldquo;{r.summary}&rdquo;</p>
                <span className="mt-auto flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.15em] text-[#14151a]/55">
                  <ThumbsUp className="h-3.5 w-3.5" />
                  {r.rating}/{r.ratingAmount} found helpful
                  <ArrowUpRight className="ml-auto h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </DarkPanel>
      )}

      {/* Popularity footnote */}
      <p className="flex items-center justify-center gap-2 pt-2 text-[10px] font-mono uppercase tracking-[0.25em] text-white/35">
        <Flame className="h-3.5 w-3.5" /> Data from AniList · updated hourly
      </p>
    </div>
  );
}
