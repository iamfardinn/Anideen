'use client';

import React, { useEffect, useRef } from 'react';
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
    image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=600&auto=format&fit=crop&q=80',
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

function GenreCard({ genre, index }: { genre: typeof GENRES[0]; index: number }) {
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
      href={`#genre-${genre.id}`}
      className="group relative overflow-hidden rounded-2xl cursor-pointer block"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transition: 'transform 0.1s ease-out, box-shadow 0.3s ease',
        aspectRatio: index === 0 || index === 3 ? '3/2' : '1/1',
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
      <div className="relative z-10 flex flex-col justify-between h-full p-5">
        {/* Top: badge */}
        <span
          className="text-[9px] font-mono tracking-[0.3em] uppercase px-2.5 py-1 rounded-full self-start"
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
            className="text-[10px] font-mono text-white/30 tracking-widest"
            style={{ fontFamily: 'var(--font-noto-jp, sans-serif)' }}
          >
            {genre.jp}
          </p>
          <div className="flex items-end justify-between gap-3">
            <div>
              <h3
                className="text-2xl font-extrabold text-white tracking-tight leading-none"
                style={{ fontFamily: 'var(--font-syne, sans-serif)' }}
              >
                {genre.label}
              </h3>
              <p className="text-[11px] text-white/40 mt-1 font-mono">{genre.desc}</p>
            </div>
            <div
              className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0"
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
            <p className="text-[9px] font-mono tracking-[0.4em] uppercase text-[#7B2FBE]">
              アニディン • Every Mood
            </p>
            <h2
              className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-[1.05]"
              style={{ fontFamily: 'var(--font-syne, sans-serif)' }}
            >
              Browse by Genre
            </h2>
            <p className="text-[11px] font-mono tracking-[0.2em] uppercase text-white/35">
              8 genres  •  12,840 titles
            </p>
          </div>
          <a
            href="#"
            className="group flex items-center gap-2 text-[11px] font-mono tracking-widest uppercase text-white/50 hover:text-white transition-colors duration-300 shrink-0"
          >
            All Genres
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
          </a>
        </div>

        {/* Bento grid */}
        <div
          className="grid gap-3"
          style={{
            gridTemplateColumns: 'repeat(4, 1fr)',
            gridTemplateRows: 'auto',
          }}
        >
          {/* Row 1: wide card + 2 square cards */}
          <div className="col-span-4 sm:col-span-2" style={{ aspectRatio: '3/2' }}>
            <div className="h-full"><GenreCard genre={GENRES[0]} index={0} /></div>
          </div>
          <div className="col-span-2 sm:col-span-1"><GenreCard genre={GENRES[1]} index={1} /></div>
          <div className="col-span-2 sm:col-span-1"><GenreCard genre={GENRES[2]} index={2} /></div>

          {/* Row 2: 2 square + wide card */}
          <div className="col-span-2 sm:col-span-1"><GenreCard genre={GENRES[4]} index={4} /></div>
          <div className="col-span-2 sm:col-span-1"><GenreCard genre={GENRES[5]} index={5} /></div>
          <div className="col-span-4 sm:col-span-2" style={{ aspectRatio: '3/2' }}>
            <div className="h-full"><GenreCard genre={GENRES[3]} index={3} /></div>
          </div>
        </div>

        {/* Row 3: remaining genres as horizontal strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">
          {GENRES.slice(6).map((genre, i) => (
            <a
              key={genre.id}
              href={`#genre-${genre.id}`}
              className="group relative overflow-hidden rounded-2xl flex items-center gap-3 px-4 py-3.5 border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.05] hover:border-white/[0.12] transition-all duration-300"
            >
              <div
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: genre.color, boxShadow: `0 0 8px ${genre.glow}` }}
              />
              <div className="min-w-0">
                <p
                  className="text-sm font-bold text-white truncate"
                  style={{ fontFamily: 'var(--font-syne, sans-serif)' }}
                >
                  {genre.label}
                </p>
                <p className="text-[10px] font-mono text-white/35">{genre.count} titles</p>
              </div>
              <ArrowRight className="w-3 h-3 text-white/20 group-hover:text-white/60 ml-auto transition-all duration-300 group-hover:translate-x-0.5 shrink-0" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
