import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getStaff } from '@/lib/anilist';
import { parseId, DetailSkeleton } from '@/components/media/media-page';
import { MediaCard, PageShell, Panel, SectionTitle } from '@/components/kit/kit';
import { ProfileHero } from '@/components/people/profile-layout';
import { Footer } from '@/components/sections/footer';
import { JsonLd, breadcrumbs } from '@/components/seo/json-ld';
import { SITE_URL, snippet } from '@/lib/site';

export async function generateMetadata({ params }: PageProps<'/staff/[id]'>): Promise<Metadata> {
  const id = parseId((await params).id);
  const s = id ? await getStaff(id) : null;
  if (!s) return { title: 'Staff not found', robots: { index: false } };
  const role = s.occupations[0] ?? 'Staff';
  const known = s.characters.slice(0, 3).map((c) => c.name).join(', ');
  const description = snippet(
    `${s.name}${s.native ? ` (${s.native})` : ''} – ${role}.${known ? ` Known for ${known}.` : ''} ${s.bio}`,
  );
  return {
    title: `${s.name} – ${role} Profile, Roles & Characters`,
    description,
    alternates: { canonical: `/staff/${s.id}` },
    openGraph: { type: 'profile', url: `/staff/${s.id}`, title: `${s.name} | AniDeen`, description, images: [{ url: s.image, alt: s.name }] },
    twitter: { card: 'summary', title: `${s.name} | AniDeen`, description, images: [s.image] },
  };
}

export default function StaffPage({ params }: PageProps<'/staff/[id]'>) {
  return (
    <main className="flex flex-1 flex-col bg-[#07080B]">
      <Suspense fallback={<DetailSkeleton />}>{params.then(({ id }) => <StaffView rawId={id} />)}</Suspense>
      <Footer />
    </main>
  );
}

async function StaffView({ rawId }: { rawId: string }) {
  const id = parseId(rawId);
  if (!id) notFound();
  const s = await getStaff(id);
  if (!s) notFound();

  const lead = s.characters[0]?.media ?? s.roles[0]?.media;

  return (
    <PageShell color={lead?.color ?? null}>
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'Person',
            '@id': `${SITE_URL}/staff/${s.id}`,
            name: s.name,
            alternateName: s.native ?? undefined,
            image: s.image,
            jobTitle: s.occupations[0],
            gender: s.gender ?? undefined,
            homeLocation: s.homeTown ?? undefined,
            description: s.bio.slice(0, 500) || undefined,
          },
          breadcrumbs([
            { name: 'AniDeen', path: '/' },
            { name: s.name, path: `/staff/${s.id}` },
          ]),
        ]}
      />
      <ProfileHero
        firstName={s.name.split(' ').slice(-1)[0]}
        fullName={s.name}
        native={s.native}
        image={s.image}
        favourites={s.favourites}
        aboutLabel="Biography:"
        bio={s.bio}
        stats={[
          ['Occupation', s.occupations.join(', ')],
          ['Language', s.language],
          ['Gender', s.gender],
          ['Age', s.age],
          ['Birthday', s.birthday],
          ['Hometown', s.homeTown],
          ['Years active', s.yearsActive],
        ]}
      />

      {s.characters.length > 0 && (
        <Panel className="p-6 sm:p-10" texture={null}>
          <SectionTitle eyebrow="Voice roles" title="Characters" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-6">
            {s.characters.map((c) => (
              <div key={c.id} className="flex flex-col gap-2">
                <Link
                  href={`/character/${c.id}`}
                  className="group relative block aspect-[2/3] overflow-hidden rounded-[22px] shadow-[0_18px_40px_-14px_rgba(0,0,0,0.45)] transition hover:-translate-y-1"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-top" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#EEECE8] via-[#EEECE8]/75 via-25% to-transparent to-55%" />
                  <div className="absolute inset-x-0 bottom-0 p-3.5">
                    <p className="text-[9px] font-mono uppercase tracking-[0.18em] text-[var(--accent-ink)]">{c.role}</p>
                    <p className="mt-0.5 text-sm font-bold leading-tight line-clamp-2">{c.name}</p>
                  </div>
                </Link>
                <Link
                  href={`/anime/${c.media.id}`}
                  className="truncate text-[11px] font-mono uppercase tracking-[0.1em] text-[#14151a]/60 hover:text-[#14151a]"
                >
                  {c.media.title}
                </Link>
              </div>
            ))}
          </div>
        </Panel>
      )}

      {s.roles.length > 0 && (
        <Panel className="p-6 sm:p-10" texture={null}>
          <SectionTitle eyebrow="Production" title="Staff roles" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-6">
            {s.roles.map((r) => (
              <MediaCard key={`${r.media.id}-${r.role}`} media={r.media} sub={r.role} />
            ))}
          </div>
        </Panel>
      )}
    </PageShell>
  );
}
