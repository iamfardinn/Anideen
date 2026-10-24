'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from '@studio-freight/lenis';

export function ParallaxComponent() {
  const parallaxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const triggerElement = parallaxRef.current?.querySelector('[data-parallax-layers]');

    let lenisInstance: InstanceType<typeof Lenis> | null = null;

    if (triggerElement) {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: triggerElement,
          start: '0% 0%',
          end: '100% 0%',
          scrub: 0,
        },
      });

      const layers = [
        { layer: '1', yPercent: 70 },
        { layer: '2', yPercent: 55 },
        { layer: '3', yPercent: 40 },
        { layer: '4', yPercent: 10 },
      ];

      layers.forEach((layerObj, idx) => {
        tl.to(
          triggerElement.querySelectorAll(`[data-parallax-layer="${layerObj.layer}"]`),
          { yPercent: layerObj.yPercent, ease: 'none' },
          idx === 0 ? undefined : '<'
        );
      });
    }

    lenisInstance = new Lenis();
    lenisInstance.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => {
      lenisInstance?.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);

    return () => {
      ScrollTrigger.getAll().forEach((st) => st.kill());
      if (triggerElement) gsap.killTweensOf(triggerElement);
      lenisInstance?.destroy();
    };
  }, []);

  return (
    <div className="parallax" ref={parallaxRef}>
      {/* ── Header / Parallax Scene ── */}
      <section className="parallax__header">
        <div className="parallax__visuals">
          <div className="parallax__black-line-overflow" />

          <div data-parallax-layers className="parallax__layers">
            {/* Layer 1 – deep background: One Piece atmospheric sky */}
            <img
              src="/one-piece.png"
              loading="eager"
              width={1600}
              data-parallax-layer="1"
              alt="One Piece – background atmosphere"
              className="parallax__layer-img"
            />

            {/* Layer 2 – mid background: AOT moody landscape */}
            <img
              src="/aot.png"
              loading="eager"
              width={1600}
              data-parallax-layer="2"
              alt="Attack on Titan – mid layer"
              className="parallax__layer-img"
            />

            {/* Layer 3 – cinematic title overlay */}
            <div data-parallax-layer="3" className="parallax__layer-title">
              <span className="parallax__eyebrow">アニディン</span>
              <h2 className="parallax__title">AniDeen</h2>
              <p className="parallax__subtitle">Your Universe. Every Story.</p>
            </div>

            {/* Layer 4 – foreground: Vagabond character art */}
            <img
              src="/vagabond.png"
              loading="eager"
              width={1600}
              data-parallax-layer="4"
              alt="Vagabond – foreground character"
              className="parallax__layer-img parallax__layer-img--foreground"
            />
          </div>

          <div className="parallax__fade" />
        </div>
      </section>

      {/* ── Content Section below ── */}
      <section className="parallax__content">
        <div className="parallax__content-inner">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="48"
            viewBox="0 0 160 160"
            fill="none"
            className="osmo-icon-svg"
            aria-hidden="true"
          >
            <path
              d="M94.8284 53.8578C92.3086 56.3776 88 54.593 88 51.0294V0H72V59.9999C72 66.6273 66.6274 71.9999 60 71.9999H0V87.9999H51.0294C54.5931 87.9999 56.3777 92.3085 53.8579 94.8283L18.3431 130.343L29.6569 141.657L65.1717 106.142C67.684 103.63 71.9745 105.396 72 108.939V160L88.0001 160L88 99.9999C88 93.3725 93.3726 87.9999 100 87.9999H160V71.9999H108.939C105.407 71.9745 103.64 67.7091 106.12 65.1938L106.142 65.1716L141.657 29.6568L130.343 18.3432L94.8284 53.8578Z"
              fill="currentColor"
            />
          </svg>

          <h3 className="parallax__content-heading">The Journey Begins</h3>
          <p className="parallax__content-body">
            Thousands of titles. One seamless experience. Discover anime the way it was
            meant to be felt — cinematic, immersive, alive.
          </p>
        </div>
      </section>

      {/* Credits */}
      <div className="osmo-credits">
        <p className="osmo-credits__p">
          Parallax by{' '}
          <a
            target="_blank"
            rel="noopener noreferrer"
            href="https://www.osmo.supply/"
            className="osmo-credits__p-a"
          >
            Osmo
          </a>
        </p>
      </div>
    </div>
  );
}
