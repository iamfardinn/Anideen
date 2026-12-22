import { Suspense } from 'react';
import type { Metadata } from 'next';
import { DetailSkeleton, MediaDetailView, mediaMetadata } from '@/components/media/media-page';
import { Footer } from '@/components/sections/footer';

export async function generateMetadata({ params }: PageProps<'/anime/[id]'>): Promise<Metadata> {
  return mediaMetadata((await params).id, 'ANIME');
}

export default function AnimePage({ params }: PageProps<'/anime/[id]'>) {
  return (
    <main className="flex-1 bg-[#07080B]">
      <Suspense fallback={<DetailSkeleton />}>
        {params.then(({ id }) => (
          <MediaDetailView rawId={id} type="ANIME" />
        ))}
      </Suspense>
      <Footer />
    </main>
  );
}
