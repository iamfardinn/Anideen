'use client';

import React, { useRef } from 'react';

const STATS = [
  { value: '12,840+', label: 'Anime Titles',    suffix: '' },
  { value: '2.4M',    label: 'Active Fans',     suffix: '' },
  { value: '99.9%',   label: 'Uptime',          suffix: '' },
  { value: '4K',      label: 'Max Quality',     suffix: '' },
  { value: '140+',    label: 'Countries',       suffix: '' },
  { value: '0',       label: 'Ads. Ever.',      suffix: '' },
];

export function StatsBar() {
  return (
    <section className="relative w-full overflow-hidden bg-[#07080B]">
      {/* separator lines */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#E63946]/30 to-transparent pointer-events-none" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent pointer-events-none" />

      {/* Subtle red glow center */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(230,57,70,0.05) 0%, transparent 70%)' }}
      />

      <div className="relative z-10 max-w-[1400px] mx-auto px-6 sm:px-12 py-14">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-8 sm:gap-6">
          {STATS.map((stat) => (
            <div key={stat.label} className="flex flex-col items-center gap-1.5 text-center group">
              <span
                className="text-3xl sm:text-4xl font-black tracking-tighter text-white transition-colors duration-300 group-hover:text-[#E63946]"
                style={{ fontFamily: 'var(--font-syne, sans-serif)' }}
              >
                {stat.value}
              </span>
              <span className="text-[10px] font-mono tracking-[0.25em] uppercase text-white/55">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
