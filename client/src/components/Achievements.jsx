import { useRef } from 'react';
import { gsap, useGSAP, reduceMotion } from '../lib/motion.js';

const STATS = [
  [15, '+', 'Years of experience helping startups, enterprises and global brands grow.'],
  [300, '+', 'Businesses trust OSHADS as their marketing partner, and counting.'],
  [6, '', 'Disciplines under one roof, from ad strategy to social media.'],
];

export default function Achievements() {
  const root = useRef(null);

  useGSAP(() => {
    if (reduceMotion) return;
    gsap.utils.toArray('.stat').forEach((el) => {
      const num = el.querySelector('.stat__num span');
      const end = Number(num.dataset.v);
      const o = { v: 0 };
      num.textContent = '0';
      gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 75%' } })
        .from(el.querySelector('.stat__rule'), { scaleX: 0, duration: 1.4, ease: 'expo.inOut' }, 0)
        .to(o, { v: end, duration: 1.8, ease: 'expo.out', onUpdate: () => { num.textContent = Math.round(o.v); } }, 0.1)
        .from(el.querySelector('.stat__label'), { y: 30, autoAlpha: 0, duration: 1, ease: 'expo.out' }, 0.3);
    });
  }, { scope: root });

  return (
    <section className="achv section" ref={root} aria-label="Achievements">
      <div className="achv__side">
        <h2 className="h2">Fifteen years of moving the numbers.</h2>
        <p className="lead">From viral campaigns to first-page Google rankings, our results speak louder than promises.</p>
      </div>
      <div className="achv__stats">
        {STATS.map(([v, suf, label]) => (
          <div className="stat" key={label}>
            <i className="stat__rule" aria-hidden="true" />
            <p className="stat__num"><span data-v={v}>{v}</span>{suf}</p>
            <p className="stat__label">{label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
