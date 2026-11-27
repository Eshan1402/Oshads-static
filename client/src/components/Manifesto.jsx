import { useRef } from 'react';
import { PenNib, ChartLineUp, Handshake } from '@phosphor-icons/react';
import { gsap, SplitText, useGSAP, reduceMotion } from '../lib/motion.js';

const PILLARS = [
  [PenNib, 'Passionate about design.'],
  [ChartLineUp, 'Obsessed with data.'],
  [Handshake, 'Committed to your growth.'],
];

const COPY = 'We are a full-service advertising and digital growth partner that blends <span class="lock" data-tag="Creative">creativity</span> with <span class="lock" data-tag="Performance">performance</span>. Designers, copywriters, SEO specialists, media planners and analysts, turning ideas into campaigns that deliver <span class="lock" data-tag="Outcome">real results</span>, not just likes or clicks.';

// "Scan and lock": each line prints in behind a scanner beam, and the key words get acquired by a targeting reticle.
export default function Manifesto() {
  const root = useRef(null);
  const text = useRef(null);
  const locks = useRef(null);

  useGSAP(() => {
    gsap.from('.pillar', {
      y: 48, autoAlpha: 0, duration: 1.1, stagger: 0.12, ease: 'expo.out',
      scrollTrigger: { trigger: '.pillars', start: 'top 85%' },
    });

    SplitText.create(text.current, {
      type: 'lines', linesClass: 'sl', mask: 'lines', autoSplit: true,
      onSplit(self) {
        locks.current.innerHTML = '';
        const LINE = 1, GAP = 0.8; // timeline units per line, and offset between line starts
        // SplitText leaves empty clones of nested spans at line breaks; skip them
        const words = [...text.current.querySelectorAll('.lock')].filter((w) => w.textContent.trim());
        const targets = words.map((word) => {
          const el = document.createElement('div');
          el.className = 'reticle';
          locks.current.appendChild(el);
          return { word, el, mask: self.masks.find((m) => m.contains(word)) };
        });
        // lock a word once the print edge of its own line has passed the word's right edge
        const sync = () => {
          const host = locks.current.getBoundingClientRect();
          targets.forEach(({ word, el, mask }) => {
            const r = word.getBoundingClientRect(), mr = mask.getBoundingClientRect();
            const on = Number(gsap.getProperty(mask, '--p')) >= (r.right - mr.left) / mr.width;
            Object.assign(el.style, { left: `${r.left - host.left}px`, top: `${r.top - host.top}px`, width: `${r.width}px`, height: `${r.height}px` });
            word.classList.toggle('is-locked', on);
            el.classList.toggle('is-locked', on);
          });
        };

        if (reduceMotion) {
          gsap.set(self.masks, { '--p': 1 });
          sync();
          return;
        }
        const tl = gsap.timeline({
          scrollTrigger: { trigger: text.current, start: 'top 78%', end: 'bottom 38%', scrub: 0.6 },
          onUpdate: sync,
        });
        self.masks.forEach((m, i) => tl.fromTo(m, { '--p': 0 }, { '--p': 1, duration: LINE, ease: 'power1.inOut' }, i * GAP));
        requestAnimationFrame(sync);
        return tl;
      },
    });
  }, { scope: root });

  return (
    <section id="about" className="manifesto section" ref={root}>
      {/* static HTML so SplitText can rewrite the DOM without React reconciling over it */}
      <p className="manifesto__text" ref={text} dangerouslySetInnerHTML={{ __html: COPY }} />
      <div className="manifesto__locks" ref={locks} aria-hidden="true" />
      <ul className="pillars">
        {PILLARS.map(([Icon, label]) => (
          <li className="pillar" key={label}>
            <Icon size={30} weight="light" aria-hidden="true" />
            <span>{label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
