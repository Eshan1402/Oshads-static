import { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, useGSAP, reduceMotion } from '../lib/motion.js';

// A trivision billboard: vertical triangular slats rotate in a wave to swap the ad.
const MESSAGES = [
  ['Media Advertising', 'Video production / OTT / YouTube', 'dark'],
  ['Influencer Marketing', 'Creator collaborations', 'accent'],
  ['Search & SEO', 'Search engine optimization', 'light'],
  ['Pay Per Click', 'Search and display ads', 'dark'],
  ['Brand & Creative', 'Identity / motion graphics', 'accent'],
  ['Social Media', 'Instagram / Facebook / LinkedIn', 'light'],
];
const STEP = 120; // degrees per face on a triangular prism

export default function Billboard() {
  const root = useRef(null);
  const frame = useRef(null);
  const step = useRef(0);
  const [size, setSize] = useState({ n: 0, w: 0, W: 0 });
  const [faces, setFaces] = useState([0, 1, 2]); // message index shown on each prism face

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => {
      const W = e.contentRect.width;
      const n = Math.max(8, Math.round(W / (W < 768 ? 42 : 58)));
      setSize((s) => (s.W === W ? s : { n, w: W / n, W }));
    });
    ro.observe(frame.current);
    return () => ro.disconnect();
  }, []);

  useGSAP(() => {
    const slats = gsap.utils.toArray('.slat', frame.current);
    if (!slats.length) return;
    gsap.set(slats, { rotationY: -STEP * step.current });
    if (reduceMotion) return;

    const flip = () => {
      const next = step.current + 1;
      setFaces((f) => { const c = [...f]; c[next % 3] = next % MESSAGES.length; return c; });
      step.current = next;
      // next frame: the hidden face has its new message before it swings into view
      requestAnimationFrame(() => gsap.to(slats, {
        rotationY: -STEP * next, duration: 1.15, ease: 'power3.inOut', stagger: { each: 0.03, from: 'start' },
      }));
    };
    let call = gsap.delayedCall(2.4, function tick() { flip(); call = gsap.delayedCall(3.4, tick); });
    const vis = ScrollTrigger.create({
      trigger: root.current, start: 'top bottom', end: 'bottom top',
      onToggle: (s) => (s.isActive ? call.resume() : call.pause()),
    });
    // board tilts as it passes through the viewport, so the slats read as physical depth
    gsap.fromTo(frame.current, { rotationX: 10 }, {
      rotationX: -8, ease: 'none',
      scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true },
    });
    return () => { call.kill(); vis.kill(); };
  }, { scope: root, dependencies: [size.n], revertOnUpdate: true });

  const { n, w, W } = size;
  const depth = w * 0.288675; // apothem of an equilateral triangle: w / (2 * tan 60)

  return (
    <section className="board" ref={root} aria-label={`Services: ${MESSAGES.map((m) => m[0]).join(', ')}`}>
      <div className="board__frame" ref={frame} aria-hidden="true">
        {Array.from({ length: n }, (_, i) => (
          <div className="slat" key={i} style={{ width: w, left: i * w }}>
            {faces.map((m, f) => {
              const [title, sub, tone] = MESSAGES[m];
              return (
                <div className={`slat__face tone-${tone}`} key={f} style={{ transform: `rotateY(${f * STEP}deg) translateZ(${depth}px)` }}>
                  <div className="board__msg" style={{ width: W, left: -i * w }}>
                    <span className="board__title">{title}</span>
                    <span className="board__sub">{sub}</span>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </section>
  );
}
