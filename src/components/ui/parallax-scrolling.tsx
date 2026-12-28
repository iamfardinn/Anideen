'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from '@studio-freight/lenis';

interface Slide {
  id: string;
  /** Base path of the responsive WebP set: `${image}-1280.webp` / `${image}-2400.webp` */
  image: string;
  accentColor: string;
  eyebrow: string;
  headline: string;
  descriptor: string;
}

const SLIDES: Slide[] = [
  {
    id: 'slide-1',
    image: '/hero/vagabond',
    accentColor: '#E63946',
    eyebrow: 'アニディン  •  Stream Anything',
    headline: 'Every legend has a first frame.',
    descriptor: 'Thousands of titles. Zero compromises.',
  },
  {
    id: 'slide-2',
    image: '/hero/one-piece',
    accentColor: '#00D4FF',
    eyebrow: 'アニディン  •  New Every Week',
    headline: 'Stories that stay with you forever.',
    descriptor: 'New episodes. Every season. All in one place.',
  },
  {
    id: 'slide-3',
    image: '/hero/aot',
    accentColor: '#FF6B9D',
    eyebrow: 'アニディン  •  Your World',
    headline: 'Feel every moment like it\'s the last.',
    descriptor: 'Built for fans who refuse to miss a thing.',
  },
];

export function ParallaxComponent() {
  const wrapperRef   = useRef<HTMLDivElement>(null);  // tall scroll container
  const stickyRef    = useRef<HTMLDivElement>(null);  // pinned viewport panel
  const imagesRef    = useRef<HTMLDivElement[]>([]);
  const textsRef     = useRef<HTMLDivElement[]>([]);
  const dotsRef      = useRef<HTMLButtonElement[]>([]);
  const progressRef  = useRef<HTMLDivElement>(null);
  const lenisRef     = useRef<Lenis | null>(null);

  // Scroll to the point in the pinned timeline where slide `i` is fully shown
  const goToSlide = (i: number) => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const travel = wrapper.offsetHeight - window.innerHeight;
    const target = wrapper.offsetTop + travel * (i / (SLIDES.length - 1));
    if (lenisRef.current) { lenisRef.current.resize(); lenisRef.current.scrollTo(target); }
    else window.scrollTo({ top: target, behavior: 'smooth' });
  };

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    // ── Lenis smooth scroll ───────────────────────────────────
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      smoothWheel: true,
    });
    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    // Route in-page anchor links (#trending, #genres …) through Lenis so they
    // glide instead of fighting the smooth-scroll loop.
    const onAnchorClick = (e: MouseEvent) => {
      const link = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"], a[href^="/#"]');
      if (!link) return;
      const hash = (link.getAttribute('href') ?? '').replace(/^\//, '');
      if (hash === '#') { e.preventDefault(); return; }
      const target = document.querySelector<HTMLElement>(hash);
      if (!target) return;
      e.preventDefault();
      lenis.resize(); // page height may have grown since init (images, live data)
      lenis.scrollTo(target, { offset: -64 });
      history.replaceState(null, '', hash);
    };
    document.addEventListener('click', onAnchorClick);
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
    // Timeline units: one unit per transition, so the total length is
    // (SLIDES.length - 1) and slide i is fully shown at exactly t = i.
    // Within each unit:
    //   0.20 → 0.50  outgoing text leaves
    //   0.50 → 0.80  incoming text arrives   (never two headlines at once)
    //   0.20 → 0.80  images crossfade underneath
    for (let i = 0; i < SLIDES.length - 1; i++) {
      tl.to(imagesRef.current[i], { opacity: 0, scale: 0.95, ease: 'power1.inOut', duration: 0.6 }, i + 0.2);
      tl.fromTo(
        imagesRef.current[i + 1],
        { opacity: 0, scale: 1.08 },
        { opacity: 1, scale: 1, ease: 'power1.inOut', duration: 0.6 },
        i + 0.2
      );
      tl.to(textsRef.current[i], { opacity: 0, y: -30, ease: 'power2.in', duration: 0.3 }, i + 0.2);
      tl.fromTo(
        textsRef.current[i + 1],
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, ease: 'power2.out', duration: 0.3 },
        i + 0.5
      );
    }
    // Pin the timeline end so the last slide gets its full hold time
    tl.set({}, {}, SLIDES.length - 1);

    return () => {
      ScrollTrigger.getAll().forEach((st) => st.kill());
      gsap.ticker.remove(ticker);
      document.removeEventListener('click', onAnchorClick);
      lenis.destroy();
      lenisRef.current = null;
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
          className="sticky top-0 left-0 w-full h-svh overflow-hidden"
        >

          {/* ── Background image layers (all stacked, opacity-driven) ── */}
          <div className="absolute inset-0 z-0">
            {SLIDES.map((slide, i) => (
              <img
                key={slide.id}
                ref={(el) => { if (el) imagesRef.current[i] = el; }}
                src={`${slide.image}-2400.webp`}
                srcSet={`${slide.image}-1280.webp 1280w, ${slide.image}-2400.webp 2400w`}
                sizes="100vw"
                decoding="async"
                alt=""
                aria-hidden="true"
                loading={i === 0 ? 'eager' : 'lazy'}
                fetchPriority={i === 0 ? 'high' : 'auto'}
                className="absolute inset-0 w-full h-full object-cover object-center will-change-[opacity,transform]"
                // First slide is visible before JS hydrates — no black flash
                style={{ opacity: i === 0 ? 1 : 0, scale: i === 0 ? '1' : '1.08' }}
              />
            ))}

            {/* Dark cinematic vignette always on top of images */}
            <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/80 via-black/25 to-black/60 pointer-events-none" />
            <div className="absolute inset-0 z-10 bg-gradient-to-r from-black/50 via-transparent to-transparent pointer-events-none" />
          </div>

          {/* ── Text layers (stacked, opacity-driven) ── */}
          <div className="absolute inset-0 z-20 pointer-events-none">
            {SLIDES.map((slide, i) => (
              <div
                key={slide.id}
                ref={(el) => { if (el) textsRef.current[i] = el; }}
                className="absolute inset-0 flex items-center pl-6 pr-16 sm:px-16 md:px-24 will-change-[opacity,transform]"
                style={{ opacity: i === 0 ? 1 : 0 }}
                aria-hidden={i !== 0}
              >
                <div className="flex flex-col items-start gap-4 max-w-xl text-left">

                  {/* Eyebrow — brand mark, tight mono */}
                  <p
                    className="text-[10px] sm:text-[11px] font-mono tracking-[0.35em] uppercase leading-none"
                    style={{ color: slide.accentColor }}
                  >
                    {slide.eyebrow}
                  </p>

                  {/* Thin accent rule */}
                  <span
                    className="block w-8 h-px"
                    style={{ backgroundColor: slide.accentColor }}
                  />

                  {/* Headline — impactful, left-aligned */}
                  <h2
                    className="text-[2rem] sm:text-5xl md:text-6xl font-extrabold leading-[1.1] tracking-tight text-white drop-shadow-[0_2px_20px_rgba(0,0,0,0.9)]"
                    style={{ fontFamily: 'var(--font-syne, sans-serif)' }}
                  >
                    {slide.headline}
                  </h2>

                  {/* Descriptor — whisper-level, mono, spaced */}
                  <p
                    className="text-[11px] sm:text-xs font-mono tracking-[0.25em] uppercase text-white/70"
                  >
                    {slide.descriptor}
                  </p>

                </div>
              </div>
            ))}
          </div>

          {/* ── Fixed UI chrome ── */}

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
            className="absolute right-5 sm:right-12 top-1/2 -translate-y-1/2 z-30 flex flex-col items-end gap-1"
          >
            {SLIDES.map((slide, i) => (
              <button
                key={slide.id}
                ref={(el) => { if (el) dotsRef.current[i] = el; }}
                onClick={() => goToSlide(i)}
                className="h-1.5 rounded-full transition-all duration-500 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white my-1.5"
                style={{
                  width: i === 0 ? '2rem' : '0.5rem',
                  backgroundColor: i === 0 ? slide.accentColor : 'rgba(255,255,255,0.3)',
                }}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </nav>

          {/* Scroll hint arrow (bottom center) */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-1.5 pointer-events-none animate-bounce">
            <span className="text-[10px] font-mono tracking-[0.3em] text-white/60 uppercase">Scroll</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-white/60">
              <path d="M12 5v14M5 12l7 7 7-7" />
            </svg>
          </div>

        </div>
      </div>
    </>
  );
}
