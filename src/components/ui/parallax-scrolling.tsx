'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from '@studio-freight/lenis';

interface AnimePage {
  id: string;
  number: string;
  series: string;
  japaneseTitle: string;
  quote: string;
  tagline: string;
  image: string;
  accentColor: string;
  badge: string;
}

const PAGES: AnimePage[] = [
  {
    id: 'vagabond',
    number: '01',
    series: 'VAGABOND',
    japaneseTitle: 'バガボンド',
    quote: 'Preoccupied with a single leaf, you won\'t see the tree. Preoccupied with a single tree, you\'ll miss the entire forest.',
    tagline: 'Miyamoto Musashi • The Way of the Sword',
    image: '/vagabond.png',
    accentColor: '#E63946',
    badge: 'SEINEN MASTERPIECE',
  },
  {
    id: 'one-piece',
    number: '02',
    series: 'ONE PIECE',
    japaneseTitle: 'ワンピース • 家族',
    quote: 'I have no pity for villains, but family is a different story.',
    tagline: 'Marineford War • Monkey D. Garp & Portgas D. Ace',
    image: '/one-piece.png',
    accentColor: '#00D4FF',
    badge: 'MARINEFORD SAGA',
  },
  {
    id: 'aot',
    number: '03',
    series: 'SHINGEKI NO KYOJIN',
    japaneseTitle: '進撃の巨人 • 自由',
    quote: 'If you win, you live. If you lose, you die. If you don\'t fight, you can\'t win.',
    tagline: 'Eren Yeager • The Burden of Freedom',
    image: '/aot.png',
    accentColor: '#FF6B9D',
    badge: 'FINAL SEASON',
  },
];

export function ParallaxComponent() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activePageIndex, setActivePageIndex] = useState(0);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const container = containerRef.current;
    if (!container) return;

    // Initialize smooth scrolling with Lenis
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);
    const tickerCallback = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(0);

    const sections = container.querySelectorAll<HTMLElement>('.parallax-page');

    sections.forEach((section, index) => {
      const bgImage = section.querySelector<HTMLElement>('.parallax-bg-img');
      const textContent = section.querySelector<HTMLElement>('.parallax-text-content');
      const kanjiWatermark = section.querySelector<HTMLElement>('.parallax-kanji');

      // Parallax effect on the background image for this specific page
      if (bgImage) {
        gsap.fromTo(
          bgImage,
          { yPercent: -12, scale: 1.15 },
          {
            yPercent: 12,
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          }
        );
      }

      // Parallax text drift
      if (textContent) {
        gsap.fromTo(
          textContent,
          { y: 50, opacity: 0.85 },
          {
            y: -50,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top center',
              end: 'bottom top',
              scrub: 0.5,
            },
          }
        );
      }

      // Kanji ambient movement
      if (kanjiWatermark) {
        gsap.fromTo(
          kanjiWatermark,
          { yPercent: 20, opacity: 0.15 },
          {
            yPercent: -20,
            opacity: 0.05,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.5,
            },
          }
        );
      }

      // Track active page index for navigation dots
      ScrollTrigger.create({
        trigger: section,
        start: 'top center',
        end: 'bottom center',
        onEnter: () => setActivePageIndex(index),
        onEnterBack: () => setActivePageIndex(index),
      });
    });

    return () => {
      ScrollTrigger.getAll().forEach((st) => st.kill());
      gsap.ticker.remove(tickerCallback);
      lenis.destroy();
    };
  }, []);

  const scrollToPage = (index: number) => {
    const sections = containerRef.current?.querySelectorAll<HTMLElement>('.parallax-page');
    if (sections && sections[index]) {
      sections[index].scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="relative bg-[#07080B] text-white overflow-hidden" ref={containerRef}>
      {/* ── Fixed Floating Navigation Dots ── */}
      <nav
        aria-label="Anime Page Navigation"
        className="fixed right-6 sm:right-10 top-1/2 -translate-y-1/2 z-50 flex flex-col gap-5 items-end pointer-events-auto"
      >
        {PAGES.map((page, idx) => {
          const isActive = activePageIndex === idx;
          return (
            <button
              key={page.id}
              onClick={() => scrollToPage(idx)}
              className="group flex items-center gap-3 cursor-pointer transition-all duration-300 focus:outline-none"
              aria-label={`Jump to ${page.series}`}
            >
              <span
                className={`text-xs font-mono tracking-widest uppercase transition-all duration-300 ${
                  isActive
                    ? 'opacity-100 translate-x-0 text-white font-bold'
                    : 'opacity-0 translate-x-3 group-hover:opacity-75 group-hover:translate-x-0 text-gray-400'
                }`}
              >
                {page.series}
              </span>
              <span
                className={`relative rounded-full transition-all duration-500 flex items-center justify-center ${
                  isActive
                    ? 'w-8 h-8 border border-white/60 bg-white/10 shadow-[0_0_20px_rgba(255,255,255,0.4)]'
                    : 'w-2.5 h-2.5 bg-white/30 group-hover:bg-white/70 group-hover:scale-125'
                }`}
              >
                {isActive && (
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: page.accentColor }}
                  />
                )}
              </span>
            </button>
          );
        })}
      </nav>

      {/* ── Fixed Top Minimal Brand Bar ── */}
      <header className="fixed top-0 left-0 right-0 z-40 px-6 sm:px-12 py-6 flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-3 pointer-events-auto">
          <span className="text-xl sm:text-2xl font-black tracking-tighter text-white font-[var(--font-syne)]">
            ANIDEEN
          </span>
          <span className="text-[10px] tracking-widest text-[#E63946] font-mono border border-[#E63946]/40 px-2 py-0.5 rounded-full uppercase bg-[#E63946]/10">
            Cinematic
          </span>
        </div>
        <div className="hidden sm:flex items-center gap-6 text-xs tracking-widest uppercase text-white/50 font-mono pointer-events-auto">
          <span>0{activePageIndex + 1} / 0{PAGES.length}</span>
          <span className="text-white/20">•</span>
          <span className="text-white/80">{PAGES[activePageIndex].series}</span>
        </div>
      </header>

      {/* ── 3 SEPARATE FULL-PAGE SECTIONS WITH BACKGROUND IMAGES ── */}
      {PAGES.map((page, index) => (
        <section
          key={page.id}
          className="parallax-page relative w-full h-screen min-h-[700px] flex items-center justify-center overflow-hidden"
          style={{ zIndex: index + 1 }}
        >
          {/* Background image container with parallax travel */}
          <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none">
            <img
              src={page.image}
              alt={page.series}
              className="parallax-bg-img absolute inset-0 w-full h-[125%] -top-[12%] object-cover object-center will-change-transform brightness-[0.78] contrast-[1.08]"
              loading={index === 0 ? 'eager' : 'lazy'}
            />
            {/* Cinematic multi-gradient overlays for deep atmosphere and legibility */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#07080B] via-transparent to-[#07080B]/80" />
            <div className="absolute inset-0 bg-radial-at-c from-transparent via-[#07080B]/30 to-[#07080B]/90" />
          </div>

          {/* Large Atmospheric Japanese Kanji Watermark in Background */}
          <div
            aria-hidden="true"
            className="parallax-kanji absolute select-none pointer-events-none font-bold text-white/[0.04] text-[16vw] sm:text-[22vw] leading-none tracking-widest font-[var(--font-noto-jp)] uppercase whitespace-nowrap will-change-transform z-1"
          >
            {page.japaneseTitle.split('•')[0].trim()}
          </div>

          {/* Foreground Story & Typography Layer */}
          <div className="parallax-text-content relative z-10 max-w-5xl mx-auto px-6 sm:px-12 text-center flex flex-col items-center">
            {/* Tag / Badge */}
            <div className="mb-4 inline-flex items-center gap-2.5 px-3.5 py-1 rounded-full border border-white/15 bg-black/40 backdrop-blur-md">
              <span
                className="w-1.5 h-1.5 rounded-full animate-pulse"
                style={{ backgroundColor: page.accentColor }}
              />
              <span className="text-[11px] font-mono tracking-widest uppercase text-white/80">
                {page.badge}
              </span>
              <span className="text-white/20">|</span>
              <span className="text-[11px] font-mono text-white/50">{page.number}</span>
            </div>

            {/* Japanese Subheading */}
            <p className="font-[var(--font-noto-jp)] text-sm sm:text-base tracking-[0.3em] text-white/60 mb-2 uppercase">
              {page.japaneseTitle}
            </p>

            {/* Giant Cinematic Series Title */}
            <h1 className="font-[var(--font-syne)] font-black text-5xl sm:text-7xl md:text-9xl tracking-tight leading-[0.95] mb-6 text-transparent bg-clip-text bg-gradient-to-b from-white via-white/90 to-white/40 drop-shadow-[0_10px_30px_rgba(0,0,0,0.8)]">
              {page.series}
            </h1>

            {/* Iconic Quote */}
            <blockquote className="max-w-2xl text-base sm:text-xl md:text-2xl text-white/90 font-light italic leading-relaxed mb-4 px-4 drop-shadow-md">
              &ldquo;{page.quote}&rdquo;
            </blockquote>

            {/* Tagline */}
            <p className="text-xs sm:text-sm font-mono tracking-widest uppercase text-white/45">
              {page.tagline}
            </p>

            {/* Scroll Indicator (first page only) */}
            {index === 0 && (
              <div className="absolute -bottom-24 sm:-bottom-28 flex flex-col items-center gap-2 pointer-events-none opacity-70 animate-bounce">
                <span className="text-[10px] font-mono tracking-[0.25em] uppercase text-white/60">
                  Scroll Down
                </span>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="text-white/60"
                >
                  <path d="M7 13l5 5 5-5M7 6l5 5 5-5" />
                </svg>
              </div>
            )}
          </div>

          {/* Bottom subtle edge divider */}
          <div className="absolute bottom-0 left-0 right-0 h-28 bg-gradient-to-b from-transparent to-[#07080B] pointer-events-none z-20" />
        </section>
      ))}

      {/* ── Footer / Final Section ── */}
      <footer className="relative z-30 py-20 px-6 sm:px-12 bg-[#07080B] border-t border-white/10 flex flex-col items-center justify-center text-center gap-4">
        <span className="text-2xl font-black tracking-tighter text-white font-[var(--font-syne)]">
          ANIDEEN
        </span>
        <p className="text-xs font-mono tracking-widest text-white/40 uppercase max-w-md">
          Crafted for the ultimate anime streaming & discovery experience.
        </p>
        <button
          onClick={() => scrollToPage(0)}
          className="mt-4 px-6 py-2.5 rounded-full border border-white/20 bg-white/5 hover:bg-white/15 text-xs font-mono tracking-widest uppercase transition-all duration-300 cursor-pointer"
        >
          Back To Top ↑
        </button>
      </footer>
    </div>
  );
}
