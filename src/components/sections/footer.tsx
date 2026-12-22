'use client';

import React, { useSyncExternalStore } from 'react';
import { Play, Heart, MessageCircle, Code, Video } from 'lucide-react';

// Where each footer link goes (unlisted ones have no page yet)
const FOOTER_HREFS: Record<string, string> = {
  'Browse All': '/search/anime',
  Trending: '/top/trending',
  'New Releases': '/seasonal',
  'Top Rated': '/top/rated',
  Seasonal: '/seasonal',
  'Browse Manga': '/search/manga',
  Schedule: '/schedule',
  'My List': '/my-list',
};

const FOOTER_LINKS = {
  Platform:  ['Browse All', 'Browse Manga', 'Trending', 'Top Rated', 'Seasonal', 'Schedule', 'My List'],
  Genres:    ['Action', 'Fantasy', 'Romance', 'Sci-Fi', 'Horror', 'Sports', 'Mystery', 'Slice of Life'],
  Company:   ['About AniDeen', 'Blog', 'Press Kit', 'Careers', 'Privacy Policy', 'Terms of Service'],
  Support:   ['Help Center', 'Contact Us', 'Discord', 'Report a Bug', 'Community', 'Status'],
};

const SOCIALS = [
  { Icon: MessageCircle, href: '#', label: 'Discord'  },
  { Icon: Video,         href: '#', label: 'YouTube'  },
  { Icon: Code,          href: '#', label: 'GitHub'   },
];

const noopSubscribe = () => () => {};

export function Footer() {
  // Read the year in the browser only — never during prerender (Next.js 16 cache components)
  const year = useSyncExternalStore(noopSubscribe, () => new Date().getFullYear(), () => null);

  return (
    <footer className="relative w-full bg-[#04050A] overflow-hidden">
      {/* Top separator */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />

      {/* Deep background glow */}
      <div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at center bottom, rgba(230,57,70,0.06) 0%, transparent 70%)' }}
      />

      <div className="relative z-10 max-w-[1400px] mx-auto px-6 sm:px-12 pt-16 pb-10">

        {/* ── Top: brand + CTA ── */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-10 mb-16 pb-16 border-b border-white/[0.06]">
          <div className="flex flex-col gap-4 max-w-md">
            <span
              className="text-3xl sm:text-4xl font-black tracking-tighter text-white"
              style={{ fontFamily: 'var(--font-syne, sans-serif)' }}
            >
              ANI<span className="text-[#E63946]">DEEN</span>
            </span>
            <p className="text-[13px] text-white/55 leading-relaxed">
              The universe of anime — streamed beautifully.<br />
              Thousands of titles. Zero compromises.
            </p>
            {/* Social links */}
            <div className="flex items-center gap-3 mt-2">
              {SOCIALS.map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-10 h-10 rounded-full border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.08] hover:border-white/[0.15] flex items-center justify-center text-white/60 hover:text-white transition-all duration-200"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Newsletter / CTA block */}
          <form
            className="flex flex-col gap-4 w-full lg:w-auto lg:min-w-[380px]"
            onSubmit={(e) => e.preventDefault()}
          >
            <label htmlFor="footer-email" className="text-[11px] font-mono tracking-[0.2em] uppercase text-white/55">
              Get notified of new drops
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="footer-email"
                type="email"
                required
                autoComplete="email"
                placeholder="your@email.com"
                className="flex-1 min-w-0 px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-[12px] font-mono text-white placeholder-white/35 outline-none focus:border-[#E63946]/50 focus:bg-white/[0.06] transition-all duration-200"
              />
              <button type="submit" className="px-5 py-3 rounded-xl bg-[#E63946] hover:bg-[#c8303c] text-white text-[11px] font-mono tracking-[0.15em] uppercase transition-all duration-200 shrink-0 cursor-pointer shadow-lg shadow-[#E63946]/20">
                Subscribe
              </button>
            </div>
            <p className="text-[10px] font-mono text-white/40">
              No spam. Unsubscribe any time.
            </p>
          </form>
        </div>

        {/* ── Link columns ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10 sm:gap-10 mb-16">
          {Object.entries(FOOTER_LINKS).map(([category, links]) => (
            <div key={category} className="flex flex-col gap-4">
              <h4 className="text-[11px] font-mono tracking-[0.3em] uppercase text-[#E63946]">
                {category}
              </h4>
              <ul className="flex flex-col gap-2.5">
                {links.map((link) => (
                  <li key={link}>
                    <a
                      href={
                        FOOTER_HREFS[link] ??
                        (category === 'Genres' ? `/search/anime?genre=${encodeURIComponent(link)}` : '#')
                      }
                      className="text-[13px] text-white/55 hover:text-white transition-colors duration-200"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* ── Bottom bar ── */}
        <div className="flex flex-col lg:flex-row items-center justify-between gap-4 pt-8 border-t border-white/[0.05]">
          <p className="text-[11px] font-mono text-white/45 text-center lg:text-left">
            © {year ? `${year} ` : ''}AniDeen. All rights reserved.
          </p>
          <p className="flex items-center gap-1.5 text-[11px] font-mono text-white/45">
            Made with <Heart className="w-3 h-3 text-[#E63946] fill-[#E63946]" /> for anime fans everywhere
          </p>
          <div className="flex items-center gap-4">
            <a href="#" className="text-[11px] font-mono text-white/45 hover:text-white transition-colors">Privacy</a>
            <a href="#" className="text-[11px] font-mono text-white/45 hover:text-white transition-colors">Terms</a>
            <a href="#" className="text-[11px] font-mono text-white/45 hover:text-white transition-colors">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
