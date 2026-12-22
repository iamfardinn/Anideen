import React from 'react';
import type { Metadata } from 'next';
import { Syne, Plus_Jakarta_Sans, Noto_Sans_JP, Geist_Mono, Anton } from 'next/font/google';
import './globals.css';
import { Navbar } from '@/components/ui/navbar';
import { ListHydrator } from '@/lib/list-store';

const syne = Syne({
  variable: '--font-syne',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  variable: '--font-jakarta',
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap',
});

const notoJP = Noto_Sans_JP({
  variable: '--font-noto-jp',
  subsets: ['latin'],
  weight: ['400', '700'],
  display: 'swap',
});

// Condensed poster face for the per-series detail pages
const anton = Anton({
  variable: '--font-anton',
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'AniDeen — Your Universe. Every Story.',
  description:
    'Discover thousands of anime titles in a cinematic, immersive streaming experience designed for true fans.',
  keywords: ['anime', 'streaming', 'AniDeen', 'watch anime', 'manga'],
  openGraph: {
    title: 'AniDeen — Your Universe. Every Story.',
    description: 'Cinematic anime streaming and discovery.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${syne.variable} ${jakarta.variable} ${notoJP.variable} ${geistMono.variable} ${anton.variable} antialiased`}
    >
      <body className="min-h-dvh flex flex-col">
          <ListHydrator />
          <Navbar />
          {children}
        </body>
    </html>
  );
}
