import type { Metadata } from 'next';
import { ScheduleClient } from '@/components/browse/schedule-client';
import { PageHero, PageShell } from '@/components/kit/kit';
import { Footer } from '@/components/sections/footer';

export const metadata: Metadata = { title: 'Airing Schedule — AniDeen' };

export default function SchedulePage() {
  return (
    <main className="flex flex-1 flex-col bg-[#07080B]">
      <PageShell>
        <PageHero
          eyebrow="アニディン • This week"
          title="Airing"
          accentWord="Schedule"
          watermark="WEEKLY"
          description="Every episode airing in the next 7 days, in your local time."
        />
        <ScheduleClient />
      </PageShell>
      <Footer />
    </main>
  );
}
