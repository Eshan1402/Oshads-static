import { useRef } from 'react';
import { ArrowUpRight } from '@phosphor-icons/react';
import { gsap, useGSAP, reduceMotion, scrollToId, EASE } from '../lib/motion.js';

const LINES = [['Advertising', 'engineered'], ['for', <em key="g">growth.</em>]];

export function ArrowBtn({ href, children, variant = 'solid', onClick }) {
  return (
    <a href={href} className={`btn btn--${variant}`} onClick={onClick}>
      {children}
      <span className="btn__icon"><ArrowUpRight size={18} weight="light" /></span>
    </a>
  );
}

export default function Hero() {
  const root = useRef(null);

  useGSAP(() => {
    if (reduceMotion) return;
    gsap.timeline({ defaults: { ease: EASE } })
      .from('.hero__media', { scale: 1.18, duration: 2.4 }, 0)
      .from('.hero__word > span', { yPercent: 110, duration: 1.3, stagger: 0.08 }, 0.2)
      .from('.hero__fade', { y: 24, autoAlpha: 0, duration: 1.1, stagger: 0.12 }, 0.7);

    gsap.to('.hero__media', {
      yPercent: 18, ease: 'none',
      scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
    });
    gsap.to('.hero__inner', {
      y: -80, autoAlpha: 0.2, ease: 'none',
      scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
    });
  }, { scope: root });

  return (
    <section id="top" className="hero" ref={root}>
      <div className="hero__media" aria-hidden="true">
        {/* Campaign analytics dashboard, Unsplash licence (free commercial use) */}
        <img
          src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=2400&q=75"
          srcSet="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=70 900w, https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1600&q=72 1600w, https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=2400&q=75 2400w"
          sizes="100vw"
          alt=""
          fetchpriority="high"
        />
      </div>
      <div className="hero__inner">
        <p className="eyebrow hero__fade">Driven by results</p>
        <h1 className="hero__title">
          {LINES.map((line, i) => (
            <span className="hero__line" key={i}>
              {line.map((w, j) => <span className="hero__word" key={j}><span>{w}</span></span>)}
            </span>
          ))}
        </h1>
        <p className="hero__sub hero__fade">
          Full-service advertising and growth partner. Creative that stops the scroll, media that finds buyers, data that proves it.
        </p>
        <div className="hero__ctas hero__fade">
          <ArrowBtn href="#contact" onClick={(e) => scrollToId(e, 'contact')}>Book a call</ArrowBtn>
          <ArrowBtn href="#work" variant="ghost" onClick={(e) => scrollToId(e, 'work')}>See our work</ArrowBtn>
        </div>
      </div>
    </section>
  );
}
