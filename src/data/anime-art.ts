// ─── Hand-picked artwork per series ─────────────────────────────────────────
//
// Every detail page works out of the box with AniList's official cover,
// banner and character art. To use your own curated images for a series:
//
//   1. Put the files in  public/anime/<anilist-id>/   e.g. public/anime/20464/hero.png
//   2. Add an entry below keyed by the AniList ID (it's in the page URL: /anime/20464)
//
// Only use images you have the rights to publish (your own, licensed, or
// press-kit art). A transparent-background character cut-out (PNG/WebP)
// looks best as `hero`, matching the reference layouts.

export interface SeriesArt {
  /** Character cut-out shown on the accent slab in the hero */
  hero?: string;
  /** Wide image used as the greyscale manga-panel texture behind panels */
  backdrop?: string;
  /** Override a character's portrait, keyed by AniList character ID */
  characters?: Record<number, string>;
}

export const SERIES_ART: Record<number, SeriesArt> = {
  // 20464: {                        // HAIKYU!!
  //   hero: '/anime/20464/hero.png',
  //   backdrop: '/anime/20464/panels.jpg',
  //   characters: { 64769: '/anime/20464/hinata.png' },
  // },
};
