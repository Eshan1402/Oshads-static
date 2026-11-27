import { useRef } from 'react';
import { ArrowUpRight } from '@phosphor-icons/react';
import { gsap, ScrollTrigger, useGSAP, reduceMotion } from '../lib/motion.js';

// Grid (12 cols, dense): row1 7+5, row2 7(cont)+5, row3 5+3+4 = no empty cells.
const SERVICES = [
  { t: 'Media Advertising', d: 'Maximise reach through targeted visual media.', l: ['Video Production', 'Influencer Collaborations', 'TV, OTT & YouTube Advertising'], cls: 'svc--a', img: 'oshads-media-studio' },
  { t: 'Advertisement Strategy', d: 'Campaigns that capture attention and drive action across every platform.', l: ['Channel planning', 'Audience research', 'Budget allocation'], cls: 'svc--b' },
  { t: 'Digital Marketing', d: 'Full-scale digital programmes built to grow revenue.', l: ['PPC (Pay Per Click)', 'Email Marketing', 'Funnel Optimization'], cls: 'svc--c' },
  { t: 'Creative Marketing', d: 'Strategic creative assets that make people stop and look.', l: ['Branding & Logo Design', 'Visual Storytelling', 'Motion Graphics'], cls: 'svc--d', img: 'oshads-creative-design' },
  { t: 'Content Marketing', d: 'Content that engages, educates and converts.', l: ['Copywriting & Blogs', 'Video Scripts', 'Case Studies'], cls: 'svc--e' },
  { t: 'Social Media Marketing', d: 'Grow your audience and build a brand presence people follow.', l: ['Instagram & Facebook Ads', 'LinkedIn Campaigns', 'Strategy & Management'], cls: 'svc--f' },
];

export default function Services() {
  const root = useRef(null);

  useGSAP(() => {
    if (reduceMotion) return;
    gsap.set('.svc', { y: 60, autoAlpha: 0 });
    ScrollTrigger.batch('.svc', {
      start: 'top 88%',
      onEnter: (els) => gsap.to(els, { y: 0, autoAlpha: 1, duration: 1.2, stagger: 0.1, ease: 'expo.out' }),
    });
    gsap.from('.services__head > *', {
      y: 40, autoAlpha: 0, duration: 1.1, stagger: 0.1, ease: 'expo.out',
      scrollTrigger: { trigger: '.services__head', start: 'top 85%' },
    });
  }, { scope: root });

  return (
    <section id="services" className="services section" ref={root}>
      <div className="services__head">
        <h2 className="h2">Six disciplines.<br />One growth team.</h2>
        <p className="lead">Strategy, media, creative and content working from the same data, so every channel pulls in the same direction.</p>
      </div>
      <div className="bento">
        {SERVICES.map((s) => (
          <article className={`svc ${s.cls}`} key={s.t}>
            {s.img && (
              <div className="svc__media" aria-hidden="true">
                <img src={`https://picsum.photos/seed/${s.img}/1400/1000?grayscale`} alt="" loading="lazy" />
              </div>
            )}
            <div className="svc__body">
              <ArrowUpRight className="svc__arrow" size={28} weight="light" aria-hidden="true" />
              <h3 className="svc__title">{s.t}</h3>
              <p className="svc__desc">{s.d}</p>
              <ul className="svc__list">{s.l.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
