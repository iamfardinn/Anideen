'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, Bell, Menu, X, Play } from 'lucide-react';

// Catalogue pages (AniList-style). Home-page sections stay reachable from the home page itself.
const NAV_LINKS = [
  { label: 'Browse',   href: '/search/anime' },
  { label: 'Manga',    href: '/search/manga' },
  { label: 'Seasonal', href: '/seasonal'     },
  { label: 'Top 100',  href: '/top/rated'    },
  { label: 'Schedule', href: '/schedule'     },
  { label: 'My List',  href: '/my-list'      },
];

export function Navbar() {
  const [scrolled,    setScrolled]    = useState(false);
  const [menuOpen,    setMenuOpen]    = useState(false);
  const [searchOpen,  setSearchOpen]  = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [query, setQuery] = useState('');
  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/search/anime?q=${encodeURIComponent(q)}` : '/search/anime');
    setSearchOpen(false);
    setQuery('');
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  // Escape closes the mobile menu / search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setMenuOpen(false);
      setSearchOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Lock the header to solid while the mobile menu is open
  const solid = scrolled || menuOpen;

  return (
    <>
      <header
        className="fixed top-0 left-0 right-0 z-[100] transition-all duration-500"
        style={{
          background: solid
            ? 'rgba(7,8,11,0.92)'
            : 'linear-gradient(to bottom, rgba(7,8,11,0.75) 0%, transparent 100%)',
          backdropFilter: solid ? 'blur(20px) saturate(180%)' : 'none',
          borderBottom: solid ? '1px solid rgba(255,255,255,0.05)' : '1px solid transparent',
        }}
      >
        <div className="max-w-[1400px] mx-auto px-5 sm:px-10 h-16 flex items-center gap-6">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group" aria-label="AniDeen Home">
            <span
              className="text-xl sm:text-2xl font-black tracking-tighter text-white transition-all duration-300 group-hover:text-[#E63946]"
              style={{ fontFamily: 'var(--font-syne, sans-serif)' }}
            >
              ANI<span className="text-[#E63946]">DEEN</span>
            </span>
          </Link>

          {/* Desktop nav links */}
          <nav className="hidden xl:flex items-center gap-0.5 ml-2" aria-label="Main navigation">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="px-3 py-1.5 whitespace-nowrap text-[11px] font-mono tracking-[0.15em] uppercase text-white/65 hover:text-white rounded-md hover:bg-white/[0.05] transition-all duration-200"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Spacer */}
          <div className="flex-1" />

          {/* Search bar (expandable) */}
          <div className="flex items-center">
            <form
              onSubmit={submitSearch}
              role="search"
              className="flex items-center overflow-hidden rounded-full border border-white/[0.08] bg-white/[0.04] transition-[width] duration-300"
              style={{ width: searchOpen ? 'min(220px, 48vw)' : '36px' }}
            >
              <button
                // preventDefault keeps the input's blur from firing first and re-opening it
                onMouseDown={(e) => e.preventDefault()}
                type="button"
                onClick={() => setSearchOpen((v) => !v)}
                aria-expanded={searchOpen}
                className="shrink-0 w-9 h-9 flex items-center justify-center text-white/50 hover:text-white transition-colors"
                aria-label="Toggle search"
              >
                <Search className="w-4 h-4" />
              </button>
              <input
                ref={searchRef}
                type="search"
                aria-label="Search anime"
                placeholder="Search anime..."
                className="bg-transparent text-[12px] font-mono text-white/80 placeholder-white/25 outline-none pr-3 w-full"
                style={{ display: searchOpen ? 'block' : 'none' }}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onBlur={() => setSearchOpen(false)}
              />
            </form>
          </div>

          {/* Notification bell */}
          <button
            className="hidden sm:flex w-9 h-9 items-center justify-center rounded-full text-white/50 hover:text-white hover:bg-white/[0.06] transition-all duration-200 relative"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#E63946]" />
          </button>

          {/* CTA */}
          <a
            href="#"
            className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-full bg-[#E63946] hover:bg-[#c8303c] text-white text-[11px] font-mono tracking-[0.15em] uppercase transition-all duration-200 shadow-lg shadow-[#E63946]/20 shrink-0"
          >
            <Play className="w-3 h-3 fill-white" />
            Start Free
          </a>

          {/* Mobile hamburger */}
          <button
            className="xl:hidden w-9 h-9 flex items-center justify-center text-white/70 hover:text-white transition-colors"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile slide-down menu */}
      <div
        id="mobile-menu"
        inert={!menuOpen}
        className="fixed top-16 left-0 right-0 z-[99] xl:hidden transition-all duration-300 overflow-hidden"
        style={{
          maxHeight: menuOpen ? '480px' : '0',
          background: 'rgba(7,8,11,0.97)',
          backdropFilter: 'blur(20px)',
          borderBottom: menuOpen ? '1px solid rgba(255,255,255,0.06)' : '1px solid transparent',
        }}
      >
        <nav className="flex flex-col px-6 py-4 gap-1">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="py-3 text-[12px] font-mono tracking-[0.2em] uppercase text-white/70 hover:text-white border-b border-white/[0.05] transition-colors duration-200"
            >
              {link.label}
            </Link>
          ))}
          <a
            href="#"
            onClick={() => setMenuOpen(false)}
            className="mt-4 flex items-center justify-center gap-2 py-3 rounded-full bg-[#E63946] text-white text-[11px] font-mono tracking-[0.2em] uppercase"
          >
            <Play className="w-3 h-3 fill-white" />
            Start Watching Free
          </a>
        </nav>
      </div>
    </>
  );
}
