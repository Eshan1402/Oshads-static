import { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP, reduceMotion } from '../lib/motion.js';

const STAGES = [
  { key: 'Reach', title: 'Find the audience.', body: 'Media plans across search, social, OTT and YouTube put your brand in front of the people who matter.' },
  { key: 'Target', title: 'Lock on to intent.', body: 'Audience data and creative testing narrow broad reach down to the buyers most likely to act.' },
  { key: 'Convert', title: 'Turn attention into action.', body: 'Funnel optimisation, landing pages and PPC move qualified traffic toward a sale.' },
  { key: 'Grow', title: 'Compound the results.', body: 'We measure every channel and reinvest in what works, so growth builds month over month.' },
];

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const ACCENT = '61,123,255';

// Builds per-particle target positions for the four states: scatter, reticle, funnel (live), bar chart.
function build(W, H) {
  const mobile = W < 768;
  const ax = mobile ? 0 : W * 0.4, aw = mobile ? W : W * 0.6;
  const ay = mobile ? H * 0.46 : 0, ah = mobile ? H * 0.54 : H;
  const cx = ax + aw / 2, cy = ay + ah / 2;
  const R = Math.min(aw, ah) * 0.36;
  const N = mobile ? 650 : 1600;
  const bars = mobile ? 9 : 14;
  const chartW = aw * 0.78, chartX = cx - chartW / 2, base = cy + R * 1.05;
  const slot = chartW / bars, barW = slot * 0.62;
  const heights = Array.from({ length: bars }, (_, b) => R * 2.1 * (0.12 + 0.88 * Math.pow((b + 1) / bars, 1.7)));
  const total = heights.reduce((a, h) => a + h, 0);
  // pick a bar weighted by its height so every bar has the same particle density
  const pickBar = (v) => { let acc = 0; for (let b = 0; b < bars; b++) { acc += heights[b]; if (v * total <= acc) return b; } return bars - 1; };

  const pts = [];
  for (let i = 0; i < N; i++) {
    const r = Math.random;
    const p = { d: r(), k: r(), ph: r() * Math.PI * 2, u: r(), fx: r() * 2 - 1, s: [] };
    p.s[0] = [r() * W, r() * H];
    if (i % 10 === 0) {
      // crosshair lines through the reticle
      const t = r() * 2.4 - 1.2;
      p.s[1] = i % 20 === 0 ? [cx + t * R, cy] : [cx, cy + t * R];
    } else {
      const ring = i % 4, rad = R * (0.25 + ring * 0.25), a = r() * Math.PI * 2;
      p.s[1] = [cx + Math.cos(a) * rad, cy + Math.sin(a) * rad];
    }
    if (i % 12 === 0) {
      const b = i % bars; // trend line riding above the bars
      p.s[3] = [chartX + (b + r()) * slot, base - heights[b] - 14 - r() * 4];
    } else {
      const b = pickBar(r());
      p.s[3] = [chartX + b * slot + r() * barW, base - r() * heights[b]];
    }
    pts.push(p);
  }
  return { pts, cx, cy, R };
}

export default function Signal() {
  const root = useRef(null);
  const canvas = useRef(null);

  useGSAP(() => {
    const cv = canvas.current;
    const ctx = cv.getContext('2d');
    const stages = gsap.utils.toArray('.signal__stage', root.current);
    const rail = gsap.utils.toArray('.signal__rail li', root.current);
    const st = { target: 0, cur: 0, active: false, raf: 0 };
    let W = 0, H = 0, geo = null;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      geo = build(W, H);
      if (!st.active) draw(performance.now());
    };

    function draw(now) {
      const time = now / 1000;
      const dt = Math.min(0.1, (now - (st.last || now)) / 1000);
      st.last = now;
      st.cur += (st.target - st.cur) * (1 - Math.pow(0.915, dt * 60 || 1)); // frame-rate independent smoothing
      const c = Math.min(st.cur, 2.9999);
      const i0 = Math.floor(c), f = c - i0;
      const conv = [0.03, 0.1, 0.32, 0.62][i0] + ([0.1, 0.32, 0.62, 0.62][i0] - [0.03, 0.1, 0.32, 0.62][i0]) * f;
      const { pts, cx, cy, R } = geo;

      ctx.clearRect(0, 0, W, H);
      const muted = [], hot = [];
      for (const p of pts) {
        // live funnel: particles stream downward and narrow toward the conversion point
        const u = (p.u + time * 0.05) % 1;
        p.s[2] = [cx + p.fx * R * (1.15 - 0.95 * u), cy - R * 1.1 + u * R * 2.2];
        const e = ease(clamp01((f - p.d * 0.35) / 0.65));
        const a = p.s[i0], b = p.s[i0 + 1];
        const drift = i0 === 0 ? 6 * (1 - e) : 1.2;
        const x = a[0] + (b[0] - a[0]) * e + Math.sin(time * 0.8 + p.ph) * drift;
        const y = a[1] + (b[1] - a[1]) * e + Math.cos(time * 0.7 + p.ph) * drift;
        (p.k < conv ? hot : muted).push(x, y);
      }
      ctx.fillStyle = 'rgba(233,237,243,0.42)';
      for (let i = 0; i < muted.length; i += 2) ctx.fillRect(muted[i], muted[i + 1], 1.6, 1.6);
      ctx.fillStyle = `rgba(${ACCENT},0.95)`;
      for (let i = 0; i < hot.length; i += 2) ctx.fillRect(hot[i], hot[i + 1], 2.2, 2.2);

      if (st.active) st.raf = requestAnimationFrame(draw);
    }

    const setRail = (idx) => rail.forEach((li, i) => li.classList.toggle('is-on', i === idx));
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    resize();

    if (reduceMotion) {
      st.cur = st.target = 3;
      draw(0);
      setRail(3);
      return () => ro.disconnect();
    }

    gsap.set(stages.slice(1), { autoAlpha: 0, y: 40 });
    const tl = gsap.timeline({
      defaults: { ease: 'power2.inOut', duration: 0.35 },
      scrollTrigger: {
        trigger: root.current,
        start: 'top top',
        end: '+=320%',
        pin: true,
        scrub: 0.6,
        onUpdate: (self) => {
          // hold each shape, then morph while its headline swaps (text swaps at i-0.55 .. i-0.3)
          const t = self.progress * 3, seg = Math.floor(t);
          st.target = Math.min(3, seg + clamp01((t - seg - 0.35) / 0.5));
          setRail(Math.min(3, Math.round(self.progress * 3)));
        },
      },
    });
    for (let i = 1; i < 4; i++) {
      tl.to(stages[i - 1], { autoAlpha: 0, y: -40 }, i - 0.55)
        .to(stages[i], { autoAlpha: 1, y: 0 }, i - 0.3);
    }
    tl.fromTo('.signal__meter i', { scaleX: 0 }, { scaleX: 1, ease: 'none', duration: 3 }, 0);

    // Only animate the canvas while the section is on screen.
    ScrollTrigger.create({
      trigger: root.current,
      start: 'top bottom',
      end: () => `+=${window.innerHeight * 5.2}`,
      onToggle: (self) => {
        st.active = self.isActive;
        cancelAnimationFrame(st.raf);
        if (st.active) st.raf = requestAnimationFrame(draw);
      },
    });
    setRail(0);
    return () => { ro.disconnect(); st.active = false; cancelAnimationFrame(st.raf); };
  }, { scope: root });

  return (
    <section id="process" className="signal" ref={root} aria-label="How a campaign moves">
      <canvas className="signal__canvas" ref={canvas} aria-hidden="true" />
      <div className="signal__copy">
        <p className="eyebrow">How a campaign moves</p>
        <div className={`signal__stages${reduceMotion ? ' is-static' : ''}`}>
          {STAGES.map((s) => (
            <div className="signal__stage" key={s.key}>
              <h2 className="signal__title">{s.title}</h2>
              <p className="signal__body">{s.body}</p>
            </div>
          ))}
        </div>
        <div className="signal__nav">
          <ol className="signal__rail">
            {STAGES.map((s) => <li key={s.key}>{s.key}</li>)}
          </ol>
          <div className="signal__meter" aria-hidden="true"><i /></div>
        </div>
      </div>
    </section>
  );
}
