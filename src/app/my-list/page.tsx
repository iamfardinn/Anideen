import type { Metadata } from 'next';
import { MyListClient } from '@/components/list/my-list-client';
import { PageHero, PageShell } from '@/components/kit/kit';
import { Footer } from '@/components/sections/footer';

export const metadata: Metadata = { title: 'My List — AniDeen' };

export default function MyListPage() {
  return (
    <main className="flex flex-1 flex-col bg-[#07080B]">
      <PageShell>
        <PageHero
          eyebrow="アニディン • Your library"
          title="My"
          accentWord="List"
          watermark="MY LIST"
          description="Track what you're watching and reading, score it, and see your stats. Saved in this browser — export it to back it up or move it to another device."
        />
        <MyListClient />
      </PageShell>
      <Footer />
    </main>
  );
}
