'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from '@studio-freight/lenis';

interface Slide {
  id: string;
  image: string;
  number: string;
  japaneseTitle: string;
  series: string;
  quote: string;
  tagline: string;
  accentColor: string;
  badge: string;
}

const SLIDES: Slide[] = [
  {
    id: 'vagabond',
    number: '01',
    image: '/vagabond.png',
    japaneseTitle: 'バガボンド',
    series: 'VAGABOND',
    quote: 'Preoccupied with a single leaf, you won\'t see the tree.',
    tagline: 'Miyamoto Musashi  •  Way of the Sword',
    accentColor: '#E63946',
    badge: 'SEINEN',
  },
  {
    id: 'one-piece',
    number: '02',
    image: '/one-piece.png',
    japaneseTitle: 'ワンピース',
    series: 'ONE PIECE',
    quote: 'I have no pity for villains, but family is a different story.',
    tagline: 'Marineford  •  Portgas D. Ace',
    accentColor: '#00D4FF',
    badge: 'SHONEN',
  },
  {
    id: 'aot',
    number: '03',
    image: '/aot.png',
    japaneseTitle: '進撃の巨人',
    series: 'SHINGEKI NO KYOJIN',
    quote: 'If you win, you live. If you lose, you die. If you don\'t fight, you can\'t win.',
    tagline: 'Eren Yeager  •  The Burden of Freedom',
    accentColor: '#FF6B9D',
    badge: 'DARK FANTASY',
  },
];

export function ParallaxComponent() {
  const wrapperRef   = useRef<HTMLDivElement>(null);  // tall scroll container
  const stickyRef    = useRef<HTMLDivElement>(null);  // pinned viewport panel
  const imagesRef    = useRef<HTMLDivElement[]>([]);
  const textsRef     = useRef<HTMLDivElement[]>([]);
  const dotsRef      = useRef<HTMLButtonElement[]>([]);
  const progressRef  = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    // ── Lenis smooth scroll ───────────────────────────────────
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      smoothWheel: true,
    });
    lenis.on('scroll', ScrollTrigger.update);
    const ticker = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(ticker);
    gsap.ticker.lagSmoothing(0);

    // ── Initial state: first slide fully visible, rest hidden ─
    imagesRef.current.forEach((img, i) => {
      gsap.set(img, { opacity: i === 0 ? 1 : 0, scale: i === 0 ? 1 : 1.08 });
    });
    textsRef.current.forEach((txt, i) => {
      gsap.set(txt, { opacity: i === 0 ? 1 : 0, y: i === 0 ? 0 : 40 });
    });

    // ── Master pinned timeline ────────────────────────────────
    // The wrapper is 400vh tall; sticky panel stays pinned for 300vh of scroll travel.
    // We split that into (SLIDES.length - 1) transition phases.
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger:  wrapperRef.current,
        start:    'top top',
        end:      'bottom bottom',
        scrub:    0.8,
        onUpdate: (self) => {
          // Sync progress bar
          if (progressRef.current) {
            progressRef.current.style.transform = `scaleX(${self.progress})`;
          }

          // Sync nav dots
          const slideProgress = self.progress * (SLIDES.length - 1);
          const activeIndex   = Math.round(slideProgress);
          dotsRef.current.forEach((dot, i) => {
            const isActive = i === activeIndex;
            dot.style.width           = isActive ? '2rem' : '0.5rem';
            dot.style.backgroundColor = isActive
              ? SLIDES[i].accentColor
              : 'rgba(255,255,255,0.3)';
          });
        },
      },
    });

    // Build transitions: slide 0→1, slide 1→2 …
    const PHASE = 1 / (SLIDES.length - 1); // fraction of total scroll per transition

    for (let i = 0; i < SLIDES.length - 1; i++) {
      const progress = i * PHASE;

      tl.addLabel(`slide-${i}-out`, progress);

      // ── Out: current image zooms & fades ──
      tl.to(imagesRef.current[i], { opacity: 0, scale: 0.95, ease: 'power2.in' }, `slide-${i}-out`);
      tl.to(textsRef.current[i],  { opacity: 0, y: -30,      ease: 'power2.in' }, `slide-${i}-out`);

      tl.addLabel(`slide-${i + 1}-in`, progress + PHASE * 0.35);

      // ── In: next image scales from slight zoom to normal ──
      tl.fromTo(
        imagesRef.current[i + 1],
        { opacity: 0, scale: 1.08 },
        { opacity: 1, scale: 1,   ease: 'power2.out' },
        `slide-${i + 1}-in`
      );
      tl.fromTo(
        textsRef.current[i + 1],
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0,      ease: 'power2.out' },
        `slide-${i + 1}-in`
      );
    }

    return () => {
      ScrollTrigger.getAll().forEach((st) => st.kill());
      gsap.ticker.remove(ticker);
      lenis.destroy();
    };
  }, []);

  return (
    <>
      {/* ── Tall scroll container: gives the scroll distance ── */}
      <div
        ref={wrapperRef}
        className="relative"
        style={{ height: `${100 * (SLIDES.length + 1)}vh` }}
      >
        {/* ── Sticky pinned panel: stays in viewport ── */}
        <div
          ref={stickyRef}
          className="sticky top-0 left-0 w-full h-screen overflow-hidden"
        >

          {/* ── Background image layers (all stacked, opacity-driven) ── */}
          <div className="absolute inset-0 z-0">
            {SLIDES.map((slide, i) => (
              <img
                key={slide.id}
                ref={(el) => { if (el) imagesRef.current[i] = el; }}
                src={slide.image}
                alt={slide.series}
                loading={i === 0 ? 'eager' : 'lazy'}
                className="absolute inset-0 w-full h-full object-cover object-center will-change-[opacity,transform]"
                style={{ opacity: 0, scale: '1.08' }}
              />
            ))}

            {/* Dark cinematic vignette always on top of images */}
            <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/80 via-black/25 to-black/60 pointer-events-none" />
            <div className="absolute inset-0 z-10 bg-gradient-to-r from-black/50 via-transparent to-transparent pointer-events-none" />
          </div>

          {/* ── Text layers (stacked, opacity-driven) ── */}
          <div className="absolute inset-0 z-20 flex items-center pointer-events-none">
            {SLIDES.map((slide, i) => (
              <div
                key={slide.id}
                ref={(el) => { if (el) textsRef.current[i] = el; }}
                className="absolute inset-0 flex items-end pb-[12vh] px-10 sm:px-16 md:px-24 will-change-[opacity,transform]"
                style={{ opacity: 0 }}
              >
                <div className="flex flex-col gap-4 max-w-2xl">
                  {/* Badge + number */}
                  <div className="flex items-center gap-3">
                    <span
                      className="text-[10px] font-mono tracking-[0.25em] px-2.5 py-1 rounded-full uppercase border"
                      style={{
                        color: slide.accentColor,
                        borderColor: `${slide.accentColor}55`,
                        backgroundColor: `${slide.accentColor}15`,
                      }}
                    >
                      {slide.badge}
                    </span>
                    <span className="text-white/30 font-mono text-xs tracking-widest">
                      {slide.number} / 0{SLIDES.length}
                    </span>
                  </div>

                  {/* Japanese title */}
                  <p
                    className="font-mono text-sm sm:text-base tracking-[0.3em] uppercase"
                    style={{ color: `${slide.accentColor}CC` }}
                  >
                    {slide.japaneseTitle}
                  </p>

                  {/* Giant series name */}
                  <h1
                    className="text-5xl sm:text-7xl md:text-8xl font-black leading-[0.9] tracking-tight text-white drop-shadow-[0_4px_30px_rgba(0,0,0,0.9)]"
                    style={{ fontFamily: 'var(--font-syne, sans-serif)' }}
                  >
                    {slide.series}
                  </h1>

                  {/* Quote */}
                  <blockquote className="text-white/75 text-base sm:text-lg md:text-xl font-light italic leading-relaxed max-w-xl border-l-2 pl-4" style={{ borderColor: slide.accentColor }}>
                    &ldquo;{slide.quote}&rdquo;
                  </blockquote>

                  {/* Tagline */}
                  <p className="text-white/40 text-xs font-mono tracking-[0.2em] uppercase">
                    {slide.tagline}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* ── Fixed UI chrome ── */}

          {/* Top brand bar */}
          <div className="absolute top-0 left-0 right-0 z-30 px-10 sm:px-16 py-7 flex items-center justify-between pointer-events-none">
            <span
              className="text-xl sm:text-2xl font-black tracking-tighter text-white"
              style={{ fontFamily: 'var(--font-syne, sans-serif)' }}
            >
              ANIDEEN
            </span>
            <span className="text-[10px] font-mono tracking-[0.25em] text-white/35 uppercase hidden sm:block">
              Scroll to explore
            </span>
          </div>

          {/* Bottom progress bar */}
          <div className="absolute bottom-0 left-0 right-0 z-30 h-[2px] bg-white/10">
            <div
              ref={progressRef}
              className="h-full bg-white origin-left will-change-transform"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>

          {/* Right-side dot navigation */}
          <nav
            aria-label="Slide navigation"
            className="absolute right-8 sm:right-12 top-1/2 -translate-y-1/2 z-30 flex flex-col gap-3"
          >
            {SLIDES.map((slide, i) => (
              <button
                key={slide.id}
                ref={(el) => { if (el) dotsRef.current[i] = el; }}
                className="h-1.5 rounded-full transition-all duration-500 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                style={{
                  width: i === 0 ? '2rem' : '0.5rem',
                  backgroundColor: i === 0 ? slide.accentColor : 'rgba(255,255,255,0.3)',
                }}
                aria-label={`Go to ${slide.series}`}
              />
            ))}
          </nav>

          {/* Scroll hint arrow (bottom center) */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-1.5 pointer-events-none animate-bounce">
            <span className="text-[9px] font-mono tracking-[0.3em] text-white/40 uppercase">Scroll</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-white/40">
              <path d="M12 5v14M5 12l7 7 7-7" />
            </svg>
          </div>

        </div>
      </div>
    </>
  );
}
