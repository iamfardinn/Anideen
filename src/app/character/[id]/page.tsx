import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCharacter } from '@/lib/anilist';
import { parseId, DetailSkeleton } from '@/components/media/media-page';
import { ANTON, MediaCard, PageShell, Panel, SectionTitle } from '@/components/kit/kit';
import { ProfileHero } from '@/components/people/profile-layout';
import { Footer } from '@/components/sections/footer';
import { JsonLd, breadcrumbs } from '@/components/seo/json-ld';
import { snippet } from '@/lib/site';

export async function generateMetadata({ params }: PageProps<'/character/[id]'>): Promise<Metadata> {
  const id = parseId((await params).id);
  const c = id ? await getCharacter(id) : null;
  if (!c) return { title: 'Character not found', robots: { index: false } };
  const series = c.appearances[0]?.media.title;
  const description = snippet(
    `${c.name}${c.native ? ` (${c.native})` : ''}${series ? ` from ${series}` : ''}: profile, age, birthday and voice actors. ${c.bio}`,
  );
  return {
    title: `${c.name}${series ? ` (${series})` : ''} – Character Profile`,
    description,
    alternates: { canonical: `/character/${c.id}` },
    openGraph: { type: 'profile', url: `/character/${c.id}`, title: `${c.name} | AniDeen`, description, images: [{ url: c.image, alt: c.name }] },
    twitter: { card: 'summary', title: `${c.name} | AniDeen`, description, images: [c.image] },
  };
}

export default function CharacterPage({ params }: PageProps<'/character/[id]'>) {
  return (
    <main className="flex flex-1 flex-col bg-[#07080B]">
      <Suspense fallback={<DetailSkeleton />}>{params.then(({ id }) => <CharacterView rawId={id} />)}</Suspense>
      <Footer />
    </main>
  );
}

async function CharacterView({ rawId }: { rawId: string }) {
  const id = parseId(rawId);
  if (!id) notFound();
  const c = await getCharacter(id);
  if (!c) notFound();

  // Theme from the character's most popular series
  const lead = c.appearances[0]?.media;

  return (
    <PageShell color={lead?.color ?? null}>
      <JsonLd
        data={breadcrumbs([
          { name: 'AniDeen', path: '/' },
          ...(lead ? [{ name: lead.title, path: `/${lead.type === 'MANGA' ? 'manga' : 'anime'}/${lead.id}` }] : []),
          { name: c.name, path: `/character/${c.id}` },
        ])}
      />
      <ProfileHero
        firstName={c.name.split(' ')[0]}
        fullName={c.name}
        native={c.native}
        image={c.image}
        favourites={c.favourites}
        bio={c.bio}
        stats={[
          ['Age', c.age],
          ['Gender', c.gender],
          ['Birthday', c.birthday],
          ['Blood type', c.bloodType],
          ...c.facts.map((f) => [f.label, f.value] as [string, string]),
          ['Also known as', c.alternative.slice(0, 2).join(', ')],
        ]}
        aside={
          lead && (
            <Link href={`/anime/${lead.id}`} className="group relative block h-48 sm:h-56 overflow-hidden rounded-[22px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={lead.cover} alt="" className="absolute inset-0 h-full w-full object-cover object-[50%_25%] transition group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
              <span className="absolute left-4 top-4 rounded-full border border-white/40 bg-black/30 px-3 py-1 text-[10px] font-mono uppercase tracking-[0.2em] text-white backdrop-blur">
                Best known for
              </span>
              <p className={`${ANTON} absolute bottom-4 left-4 right-4 text-2xl uppercase leading-none text-white`}>
                {lead.title}
              </p>
            </Link>
          )
        }
      />

      {c.appearances.length > 0 && (
        <Panel className="p-6 sm:p-10" texture={null}>
          <SectionTitle eyebrow="Media" title="Appearances" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-6">
            {c.appearances.map((a) => (
              <div key={`${a.media.type}-${a.media.id}`} className="flex flex-col gap-2">
                <MediaCard media={a.media} sub={`${a.role} · ${a.media.format ?? ''}`} />
                {a.voiceActors[0] && (
                  <Link
                    href={`/staff/${a.voiceActors[0].id}`}
                    className="flex items-center gap-2 rounded-xl bg-white/60 p-1.5 pr-3 transition hover:bg-white"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={a.voiceActors[0].image} alt="" className="h-8 w-8 rounded-lg object-cover" />
                    <span className="min-w-0">
                      <span className="block truncate text-[12px] font-bold">{a.voiceActors[0].name}</span>
                      <span className="block text-[9px] font-mono uppercase tracking-[0.15em] text-[#14151a]/55">
                        {a.voiceActors[0].language}
                      </span>
                    </span>
                  </Link>
                )}
              </div>
            ))}
          </div>
        </Panel>
      )}
    </PageShell>
  );
}
