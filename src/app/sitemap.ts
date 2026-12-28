import type { MetadataRoute } from 'next';
import { getTopList } from '@/lib/anilist';
import type { MediaCardData } from '@/lib/anilist-client';
import { SITE_URL } from '@/lib/site';

// Static hub pages + the most-searched titles (popular, top-rated, trending,
// top manga). Every other title is reachable by crawling links from these.

const STATIC: { path: string; priority: number; freq: MetadataRoute.Sitemap[number]['changeFrequency'] }[] = [
  { path: '/', priority: 1, freq: 'daily' },
  { path: '/search/anime', priority: 0.9, freq: 'daily' },
  { path: '/search/manga', priority: 0.8, freq: 'daily' },
  { path: '/seasonal', priority: 0.9, freq: 'daily' },
  { path: '/schedule', priority: 0.9, freq: 'hourly' },
  { path: '/top/rated', priority: 0.9, freq: 'daily' },
  { path: '/top/trending', priority: 0.9, freq: 'hourly' },
  { path: '/top/popular', priority: 0.8, freq: 'daily' },
  { path: '/top/upcoming', priority: 0.8, freq: 'daily' },
  { path: '/top/manga', priority: 0.8, freq: 'daily' },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lists = await Promise.all([
    getTopList('popular', 'ANIME'),
    getTopList('rated', 'ANIME'),
    getTopList('trending', 'ANIME'),
    getTopList('rated', 'MANGA'),
  ]);

  const seen = new Set<string>();
  const media: MetadataRoute.Sitemap = [];
  lists.forEach((list, i) => {
    for (const m of (list ?? []) as MediaCardData[]) {
      const path = `/${m.type === 'MANGA' ? 'manga' : 'anime'}/${m.id}`;
      if (seen.has(path)) continue;
      seen.add(path);
      media.push({
        url: `${SITE_URL}${path}`,
        changeFrequency: m.status === 'Releasing' ? 'daily' : 'weekly',
        priority: i === 2 ? 0.8 : 0.7,
        images: m.cover ? [m.cover] : undefined,
      });
    }
  });

  return [
    ...STATIC.map((s) => ({ url: `${SITE_URL}${s.path}`, changeFrequency: s.freq, priority: s.priority })),
    ...media,
  ];
}
