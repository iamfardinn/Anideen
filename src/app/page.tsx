import { ParallaxComponent }   from '@/components/ui/parallax-scrolling';
import { FeaturedAnimeSection } from '@/components/sections/featured-anime';
import { GenresSection }        from '@/components/sections/genres';
import { NewReleasesSection }   from '@/components/sections/new-releases';
import { StatsBar }             from '@/components/sections/stats-bar';
import { Footer }               from '@/components/sections/footer';

export default function Home() {
  return (
    <main className="flex flex-col min-h-dvh">
      {/* 1. Hero — scroll-driven parallax cinematic slideshow */}
      <ParallaxComponent />

      {/* 2. Platform stats strip */}
      <StatsBar />

      {/* 3. Trending / Featured Anime — coverflow carousel + AniList live data */}
      <FeaturedAnimeSection />

      {/* 4. New Releases this season */}
      <NewReleasesSection />

      {/* 5. Browse by Genre — bento 3D tilt cards */}
      <GenresSection />

      {/* 6. Footer */}
      <Footer />
    </main>
  );
}
