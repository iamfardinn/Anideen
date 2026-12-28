<div align="center">

# AniDeen

**Discover, track & explore anime and manga — in a cinematic, manga-panel inspired interface.**

An AniList-style anime & manga database built with Next.js 16, powered by the public [AniList](https://anilist.co) GraphQL API.

![Next.js](https://img.shields.io/badge/Next.js-16.5-000?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=000)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=fff)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=fff)
![Data: AniList](https://img.shields.io/badge/Data-AniList_API-02A9FF)

</div>

---

## ✨ Features

### Discover
- **Cinematic home page** — scroll-driven parallax hero, trending coverflow carousel, new releases, all-time greatest and a bento genre grid.
- **Browse & search** anime and manga with filters for genre, year, season, format, status and sort order. Filters live in the URL, so every search is shareable.
- **Seasonal chart** — everything airing in any season, grouped into TV, TV Short, Movies and OVA / ONA / Specials.
- **Airing schedule** — every episode airing in the next 7 days, shown in your local time.
- **Rankings** — Top 100 anime, trending, all-time popular, upcoming and Top 100 manga.

### Every title gets its own page
Each anime and manga page is **automatically themed with the series' own colour** and laid out like a manga poster:
- Hero with diagonal accent slab, giant watermark title, score badge and stats
- **Main cast** carousel → click a character for a full profile panel
- Information sheet, **official "Where to watch" links**, live next-episode countdown and tags
- Relations (prequels, sequels, adaptations), score & status distribution charts, rankings
- Episode thumbnails, staff, recommendations and community reviews

### People & studios
- **Character pages** — bio, age, birthday, appearances and voice actors
- **Staff / voice actor pages** — biography, characters voiced and production roles
- **Studio pages** — full filmography
- **Review pages** — full community reviews

### Your list
- **Add to list** on every title: status (Watching, Planning, Completed, Paused, Dropped, Rewatching), progress, score and private notes
- **Favourites**, a **My List** page with status tabs and quick progress buttons
- **Stats** — entries, episodes watched, days watched, mean score, top genres
- **Export / import** your list as JSON. No account needed — everything is stored in your browser.

### Built for search engines
- Per-page titles, descriptions, canonical URLs, Open Graph and Twitter cards
- `sitemap.xml`, `robots.txt`, web app manifest and generated icons / share image
- schema.org structured data: `WebSite` + search box, `TVSeries` / `Movie` / `Book` with ratings, `Person`, `Review`, `ItemList`, breadcrumbs
- Responsive WebP hero images (≈ 99% smaller than the source PNGs)

---

## 🛠 Tech stack

| | |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router, Cache Components, Partial Prerendering) |
| UI | React 19, Tailwind CSS 4, lucide-react icons |
| Motion | GSAP ScrollTrigger + Lenis smooth scroll |
| State | Zustand (persisted personal list) |
| Data | [AniList GraphQL API](https://docs.anilist.co) — server responses cached hourly with `'use cache'` |
| Fonts | Anton, Syne, Plus Jakarta Sans, Noto Sans JP, Geist Mono |

---

## 🚀 Getting started

```bash
git clone https://github.com/iamfardinn/Anideen.git
cd Anideen
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). No API keys are required.

```bash
npm run build   # production build
npm start       # serve the production build
npm run lint    # lint
```

### Environment variables (optional)

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Your public URL (e.g. `https://anideen.com`). Used for canonical links, the sitemap and share cards. On Vercel the production domain is detected automatically. |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Token from Google Search Console's HTML-tag verification. |

---

## 🗺 Routes

| Route | Page |
|---|---|
| `/` | Home |
| `/search/anime`, `/search/manga` | Browse & search |
| `/anime/[id]`, `/manga/[id]` | Title pages (AniList IDs) |
| `/character/[id]`, `/staff/[id]`, `/studio/[id]` | People & studios |
| `/review/[id]` | Review |
| `/top/rated` · `/top/trending` · `/top/popular` · `/top/upcoming` · `/top/manga` | Rankings |
| `/seasonal?season=fall&year=2026` | Seasonal chart |
| `/schedule` | Airing schedule |
| `/my-list` | Your list |

---

## 🎨 Custom artwork per series

Pages use AniList's official art by default. To use your own images for a series, drop them in `public/anime/<anilist-id>/` and register them in [`src/data/anime-art.ts`](src/data/anime-art.ts) — a transparent character cut-out works best for the hero. Only use images you have the rights to publish.

---

## ☁️ Deploy

The easiest way is [Vercel](https://vercel.com/new): import this repository, keep the defaults and deploy. Every push to `master` redeploys automatically.

After deploying, add the site to [Google Search Console](https://search.google.com/search-console) and submit `https://<your-domain>/sitemap.xml`.

---

## 📁 Project structure

```
src/
├── app/                 # routes, metadata, sitemap, robots, icons, OG image
├── components/
│   ├── anime/           # title hero, cast explorer, manga texture
│   ├── browse/          # browse, seasonal and schedule clients
│   ├── kit/             # shared UI kit + list editor
│   ├── list/            # My List page
│   ├── media/           # title page extras, countdown
│   ├── people/          # character / staff profile layout
│   ├── sections/        # home page sections + footer
│   ├── seo/             # JSON-LD structured data
│   └── ui/              # navbar, parallax hero, coverflow carousel
├── data/                # optional curated artwork
└── lib/                 # AniList client, colours, list store, site config
```

---

## 🙏 Credits

- Anime & manga data and images: [AniList](https://anilist.co) via its public API. AniDeen is not affiliated with AniList.
- All anime and manga titles, characters and artwork belong to their respective creators and rights holders.
