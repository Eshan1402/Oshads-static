import { useEffect, useRef } from 'react';
import { reduceMotion } from '../lib/motion.js';

// Perspective grid floor behind the footer. The ground scrolls toward the viewer,
// signal pulses race in from the horizon, and the vanishing point follows the cursor.
const ACCENT = '61,123,255';

export default function Horizon() {
  const ref = useRef(null);

  useEffect(() => {
    const cv = ref.current;
    const host = cv.parentElement;
    const ctx = cv.getContext('2d');
    const pulses = [];
    let W = 0, H = 0, hz = 0, N = 16, S = 0, lineGrad = null;
    let vx = 0, tx = 0, offset = 0, raf = 0, visible = false, last = 0, nextPulse = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // horizon sits just above the giant wordmark, so it never crosses the footer links
      const word = host.querySelector('.footer__word');
      hz = word ? word.getBoundingClientRect().top - cv.getBoundingClientRect().top - 24 : H * 0.45;
      N = W < 768 ? 8 : 16;
      S = (W * 1.5) / N;
      vx = tx = W / 2;
      lineGrad = ctx.createLinearGradient(0, hz, 0, H);
      lineGrad.addColorStop(0, 'rgba(233,237,243,0)');
      lineGrad.addColorStop(1, 'rgba(233,237,243,0.24)');
      if (!visible) draw(performance.now());
    };

    // ground point for lane X at depth z (z = 1 is the bottom edge, z -> infinity is the horizon)
    const at = (X, z) => {
      const bx = W / 2 + X * S;
      return [bx + (vx - bx) * (1 - 1 / z), hz + (H - hz) / z];
    };

    function draw(now) {
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      vx += (tx - vx) * (1 - Math.pow(0.02, dt));
      offset += dt * 0.55;

      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1;
      ctx.strokeStyle = lineGrad;
      ctx.beginPath();
      for (let X = -N; X <= N; X++) {
        const [x0, y0] = at(X, 400), [x1, y1] = at(X, 1);
        ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
      }
      const f = offset % 1;
      for (let k = 0; k < 40; k++) {
        const z = k + 1 - f;
        if (z < 0.6) continue;
        const y = hz + (H - hz) / z;
        ctx.moveTo(0, y); ctx.lineTo(W, y);
      }
      ctx.stroke();

      // horizon line
      const hg = ctx.createLinearGradient(0, 0, W, 0);
      hg.addColorStop(0, `rgba(${ACCENT},0)`);
      hg.addColorStop(vx / W, `rgba(${ACCENT},0.85)`);
      hg.addColorStop(1, `rgba(${ACCENT},0)`);
      ctx.fillStyle = hg;
      ctx.fillRect(0, hz - 0.5, W, 1);

      if (!reduceMotion && now > nextPulse) {
        pulses.push({ X: Math.round((Math.random() * 2 - 1) * N), z: 26, v: 6 + Math.random() * 8 });
        nextPulse = now + 140 + Math.random() * 260;
      }
      ctx.fillStyle = `rgb(${ACCENT})`;
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.z -= dt * p.v * (p.z * 0.12 + 0.2); // accelerates as it approaches
        if (p.z < 0.8) { pulses.splice(i, 1); continue; }
        for (let t = 0; t < 7; t++) {
          const [x, y] = at(p.X, p.z + t * 0.35 * Math.max(1, p.z * 0.15));
          const s = Math.max(1.5, 7 / (p.z + t * 0.3));
          ctx.globalAlpha = (1 - t / 7) * Math.min(1, 3 / p.z + 0.25);
          ctx.fillRect(x - s / 2, y - s / 2, s, s);
        }
      }
      ctx.globalAlpha = 1;
      if (visible && !reduceMotion) raf = requestAnimationFrame(draw);
    }

    const move = (e) => {
      const r = cv.getBoundingClientRect();
      tx = W / 2 + (e.clientX - r.left - W / 2) * 0.35;
    };
    const leave = () => { tx = W / 2; };
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible && !reduceMotion) { last = 0; raf = requestAnimationFrame(draw); }
    });
    const ro = new ResizeObserver(resize);

    ro.observe(cv); io.observe(host);
    if (!reduceMotion) {
      host.addEventListener('pointermove', move);
      host.addEventListener('pointerleave', leave);
    }
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', leave);
    };
  }, []);

  return <canvas className="horizon" ref={ref} aria-hidden="true" />;
}
