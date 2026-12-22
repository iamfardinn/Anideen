'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

const GENRES = [
  {
    id:    'action',
    label: 'Action',
    jp:    'アクション',
    count: '2,847',
    color: '#E63946',
    glow:  'rgba(230,57,70,0.35)',
    image: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=600&auto=format&fit=crop&q=80',
    desc:  'High-octane battles & epic showdowns',
  },
  {
    id:    'fantasy',
    label: 'Fantasy',
    jp:    'ファンタジー',
    count: '1,934',
    color: '#7B2FBE',
    glow:  'rgba(123,47,190,0.35)',
    image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80',
    desc:  'Mythic worlds & boundless magic',
  },
  {
    id:    'romance',
    label: 'Romance',
    jp:    'ロマンス',
    count: '1,512',
    color: '#FF6B9D',
    glow:  'rgba(255,107,157,0.35)',
    image: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&auto=format&fit=crop&q=80',
    desc:  'Heartfelt love stories that move you',
  },
  {
    id:    'sci-fi',
    label: 'Sci-Fi',
    jp:    'SF・サイエンス',
    count: '1,103',
    color: '#00D4FF',
    glow:  'rgba(0,212,255,0.35)',
    image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80',
    desc:  'Future worlds & cosmic adventures',
  },
  {
    id:    'horror',
    label: 'Horror',
    jp:    'ホラー',
    count: '689',
    color: '#FF4500',
    glow:  'rgba(255,69,0,0.35)',
    image: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=600&auto=format&fit=crop&q=80',
    desc:  'Dark tales that haunt your sleep',
  },
  {
    id:    'sports',
    label: 'Sports',
    jp:    'スポーツ',
    count: '524',
    color: '#F4A942',
    glow:  'rgba(244,169,66,0.35)',
    image: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=600&auto=format&fit=crop&q=80',
    desc:  'The thrill of competition & spirit',
  },
  {
    id:    'mystery',
    label: 'Mystery',
    jp:    'ミステリー',
    count: '943',
    color: '#4ECDC4',
    glow:  'rgba(78,205,196,0.35)',
    image: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&auto=format&fit=crop&q=80',
    desc:  'Twists, secrets & unseen truths',
  },
  {
    id:    'slice',
    label: 'Slice of Life',
    jp:    '日常',
    count: '1,288',
    color: '#A8E6CF',
    glow:  'rgba(168,230,207,0.30)',
    image: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&auto=format&fit=crop&q=80',
    desc:  'Beautiful moments of everyday life',
  },
];

function GenreCard({ genre, wide = false }: { genre: typeof GENRES[0]; wide?: boolean }) {
  const cardRef = useRef<HTMLAnchorElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width  - 0.5) * 16;
    const y = ((e.clientY - rect.top)  / rect.height - 0.5) * -12;
    card.style.transform = `perspective(600px) rotateY(${x}deg) rotateX(${y}deg) translateZ(8px)`;
  };

  const handleMouseLeave = () => {
    if (cardRef.current) {
      cardRef.current.style.transform = 'perspective(600px) rotateY(0deg) rotateX(0deg) translateZ(0px)';
    }
  };

  return (
    <a
      ref={cardRef}
      href={`/search/anime?genre=${encodeURIComponent(genre.label)}`}
      // Square cards set the row height; wide cards stretch to match it,
      // so every card in a row lines up top and bottom.
      className={`group relative overflow-hidden rounded-2xl cursor-pointer block h-full ${
        wide ? 'aspect-[2/1] lg:aspect-auto' : 'aspect-square'
      }`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transition: 'transform 0.1s ease-out, box-shadow 0.3s ease',
        transformStyle: 'preserve-3d',
      }}
    >
      {/* Background image */}
      <div className="absolute inset-0">
        <img
          src={genre.image}
          alt={genre.label}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        {/* Dark overlay */}
        <div
          className="absolute inset-0 transition-opacity duration-500"
          style={{
            background: `linear-gradient(135deg, ${genre.glow} 0%, rgba(7,8,11,0.85) 60%, rgba(7,8,11,0.95) 100%)`,
          }}
        />
        {/* Hover glow */}
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={{
            background: `radial-gradient(ellipse at 30% 30%, ${genre.glow} 0%, transparent 60%)`,
          }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col justify-between h-full p-4 sm:p-5">
        {/* Top: badge */}
        <span
          className="text-[10px] font-mono tracking-[0.25em] uppercase px-2.5 py-1 rounded-full self-start backdrop-blur-sm"
          style={{
            backgroundColor: `${genre.color}22`,
            border: `1px solid ${genre.color}44`,
            color: genre.color,
          }}
        >
          {genre.count} titles
        </span>

        {/* Bottom: label block */}
        <div className="flex flex-col gap-1">
          <p
            className="text-[11px] text-white/50 tracking-widest"
            style={{ fontFamily: 'var(--font-noto-jp, sans-serif)' }}
          >
            {genre.jp}
          </p>
          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0">
              <h3
                className="text-base min-[400px]:text-lg sm:text-2xl font-extrabold text-white tracking-tight leading-none truncate"
                style={{ fontFamily: 'var(--font-syne, sans-serif)' }}
              >
                {genre.label}
              </h3>
              <p className="text-[11px] text-white/60 mt-1.5 line-clamp-2">{genre.desc}</p>
            </div>
            <div
              className="hidden sm:flex shrink-0 w-8 h-8 rounded-full items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0"
              style={{ backgroundColor: genre.color }}
            >
              <ArrowRight className="w-3.5 h-3.5 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom accent line */}
      <div
        className="absolute bottom-0 left-0 right-0 h-[2px] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500"
        style={{ backgroundColor: genre.color }}
      />
    </a>
  );
}

export function GenresSection() {
  return (
    <section id="genres" className="relative w-full bg-[#07080B] py-24 overflow-hidden">
      {/* Subtle noise texture overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />

      <div className="relative z-10 max-w-[1400px] mx-auto px-6 sm:px-12">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-14">
          <div className="flex flex-col gap-3">
            <p className="text-[10px] font-mono tracking-[0.4em] uppercase text-[#A66BFF]">
              アニディン • Every Mood
            </p>
            <h2
              className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-[1.05]"
              style={{ fontFamily: 'var(--font-syne, sans-serif)' }}
            >
              Browse by Genre
            </h2>
            <p className="text-[11px] font-mono tracking-[0.2em] uppercase text-white/55">
              8 genres  •  12,840 titles
            </p>
          </div>
          <Link
            href="/search/anime"
            className="group flex items-center gap-2 text-[11px] font-mono tracking-widest uppercase text-white/65 hover:text-white transition-colors duration-300 shrink-0"
          >
            All Genres
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Bento grid — 2 cols up to tablet, 4 on desktop (square cards stay readable) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Row 1: wide card + 2 square cards */}
          <div className="col-span-2"><GenreCard genre={GENRES[0]} wide /></div>
          <div><GenreCard genre={GENRES[1]} /></div>
          <div><GenreCard genre={GENRES[2]} /></div>

          {/* Row 2: 2 square + wide card */}
          <div><GenreCard genre={GENRES[4]} /></div>
          <div><GenreCard genre={GENRES[5]} /></div>
          <div className="col-span-2"><GenreCard genre={GENRES[3]} wide /></div>
        </div>

        {/* Row 3: remaining genres as horizontal strip */}
        <div className="grid grid-cols-2 gap-3 mt-3">
          {GENRES.slice(6).map((genre, i) => (
            <a
              key={genre.id}
              href={`/search/anime?genre=${encodeURIComponent(genre.label)}`}
              className="group relative overflow-hidden rounded-2xl flex items-center gap-3 px-4 py-3.5 border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.05] hover:border-white/[0.12] transition-all duration-300"
            >
              <div
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: genre.color, boxShadow: `0 0 8px ${genre.glow}` }}
              />
              <div className="min-w-0">
                <p
                  className="text-sm font-bold text-white leading-tight"
                  style={{ fontFamily: 'var(--font-syne, sans-serif)' }}
                >
                  {genre.label}
                </p>
                <p className="text-[10px] font-mono text-white/55">{genre.count} titles</p>
              </div>
              <ArrowRight className="w-3 h-3 text-white/40 group-hover:text-white/80 ml-auto transition-all duration-300 group-hover:translate-x-0.5 shrink-0" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
