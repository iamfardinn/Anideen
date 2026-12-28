import { GITHUB_URL, SITE_DESCRIPTION, SITE_NAME, SITE_URL, jsonLd } from '@/lib/site';
import type { AnimeDetail, MediaExtras } from '@/lib/anilist';
import type { MediaCardData } from '@/lib/anilist-client';

// schema.org structured data. Rendered as <script type="application/ld+json">
// (escaped against "</script>" injection), as the Next.js JSON-LD guide recommends.

export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(data)} />;
}

const abs = (path: string) => `${SITE_URL}${path}`;

export function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.path) })),
  };
}

/** Home page: enables the sitelinks search box and names the brand. */
export function siteSchema() {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: SITE_NAME,
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      inLanguage: 'en',
      potentialAction: {
        '@type': 'SearchAction',
        target: { '@type': 'EntryPoint', urlTemplate: `${SITE_URL}/search/anime?q={search_term_string}` },
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: SITE_NAME,
      url: SITE_URL,
      logo: abs('/icon'),
      sameAs: [GITHUB_URL],
    },
  ];
}

/** Anime → TVSeries / Movie, manga → Book, with aggregate rating from AniList scores. */
export function mediaSchema(media: AnimeDetail, extras: MediaExtras | null) {
  const isManga = media.type === 'MANGA';
  const path = `/${isManga ? 'manga' : 'anime'}/${media.id}`;
  const type = isManga ? 'Book' : media.format === 'Movie' || media.format === 'MOVIE' ? 'Movie' : 'TVSeries';
  const ratingCount = extras?.scoreDistribution.reduce((n, s) => n + s.amount, 0) ?? 0;

  const node: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': type,
    '@id': abs(path),
    url: abs(path),
    name: media.title,
    alternateName: [media.romaji, media.native, ...(extras?.synonyms ?? [])].filter(
      (n, i, a) => n && n !== media.title && a.indexOf(n) === i,
    ),
    image: media.cover,
    description: media.description.slice(0, 500),
    genre: media.genres,
    inLanguage: 'ja',
    ...(extras?.startDate && { datePublished: extras.startDate }),
    ...(media.score &&
      ratingCount > 0 && {
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: Math.round(media.score * 10),
          bestRating: 100,
          worstRating: 1,
          ratingCount,
        },
      }),
  };

  if (isManga) {
    node.bookFormat = 'GraphicNovel';
  } else {
    if (type === 'TVSeries' && media.episodes) node.numberOfEpisodes = media.episodes;
    if (media.duration && type === 'Movie') node.duration = `PT${media.duration}M`;
    const studios = extras?.studios.filter((s) => s.main) ?? [];
    if (studios.length) node.productionCompany = studios.map((s) => ({ '@type': 'Organization', name: s.name, url: abs(`/studio/${s.id}`) }));
    if (media.trailerUrl) node.trailer = { '@type': 'VideoObject', name: `${media.title} trailer`, embedUrl: media.trailerUrl, thumbnailUrl: media.cover, uploadDate: extras?.startDate ?? undefined };
  }

  // Voice cast (real people) for anime
  if (!isManga) {
    const actors = [...new Set(media.characters.slice(0, 10).map((c) => c.voiceActor).filter(Boolean))];
    if (actors.length) node.actor = actors.map((name) => ({ '@type': 'Person', name }));
  }

  return [
    node,
    breadcrumbs([
      { name: SITE_NAME, path: '/' },
      { name: isManga ? 'Manga' : 'Anime', path: isManga ? '/search/manga' : '/search/anime' },
      { name: media.title, path },
    ]),
  ];
}

/** Rankings page → ordered ItemList of title URLs. */
export function itemListSchema(name: string, items: MediaCardData[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    itemListOrder: 'https://schema.org/ItemListOrderDescending',
    numberOfItems: items.length,
    itemListElement: items.map((m, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: abs(`/${m.type === 'MANGA' ? 'manga' : 'anime'}/${m.id}`),
      name: m.title,
    })),
  };
}
