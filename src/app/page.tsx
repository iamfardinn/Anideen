import { ParallaxComponent }    from '@/components/ui/parallax-scrolling';
import { FeaturedAnimeSection } from '@/components/sections/featured-anime';

export default function Home() {
  return (
    <main>
      <ParallaxComponent />
      <FeaturedAnimeSection />
    </main>
  );
}
