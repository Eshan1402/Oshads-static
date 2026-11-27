import { useEffect, useRef } from 'react';
import { reduceMotion } from '../lib/motion.js';

// LED billboard matrix behind the contact section: cells glow under the cursor,
// and "impressions" land as square ripples. Click anywhere to send your own.
const ACCENT = '61,123,255';
const LIFE = 2.2; // seconds a ripple lives

export default function Matrix() {
  const ref = useRef(null);

  useEffect(() => {
    const cv = ref.current;
    const host = cv.parentElement;
    const ctx = cv.getContext('2d');
    const ptr = { x: 0, y: 0, on: false };
    const ripples = [];
    let W = 0, H = 0, cell = 22, cols = 0, rows = 0, energy = new Float32Array(0);
    let raf = 0, visible = false, last = 0, nextPing = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = W < 768 ? 18 : 24;
      cols = Math.ceil(W / cell); rows = Math.ceil(H / cell);
      energy = new Float32Array(cols * rows);
      if (!visible) draw(performance.now());
    };

    function draw(now) {
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      if (!reduceMotion && now > nextPing) {
        ripples.push({ x: Math.random() * W, y: Math.random() * H, t: 0, s: 0.6 + Math.random() * 0.4 });
        nextPing = now + 500 + Math.random() * 900;
      }
      for (let i = ripples.length - 1; i >= 0; i--) if ((ripples[i].t += dt) > LIFE) ripples.splice(i, 1);

      const decay = Math.pow(0.04, dt);
      const R = W < 768 ? 90 : 150;
      const pad = cell * 0.3, size = cell - pad * 2;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(233,237,243,0.045)';
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) ctx.fillRect(i * cell + pad, j * cell + pad, size, size);

      ctx.fillStyle = `rgb(${ACCENT})`;
      for (let j = 0; j < rows; j++) {
        const cy = j * cell + cell / 2;
        for (let i = 0; i < cols; i++) {
          const k = j * cols + i, cx = i * cell + cell / 2;
          let e = energy[k] * decay;
          if (ptr.on) {
            const d = Math.hypot(cx - ptr.x, cy - ptr.y);
            if (d < R) e = Math.max(e, (1 - d / R) * 0.95);
          }
          for (const r of ripples) {
            // Chebyshev distance makes the ripple a square, like pixels on a screen
            const d = Math.max(Math.abs(cx - r.x), Math.abs(cy - r.y));
            const band = 1 - Math.abs(d - r.t * 260 * r.s) / (cell * 1.2);
            if (band > 0) e = Math.max(e, band * (1 - r.t / LIFE) * r.s);
          }
          energy[k] = e;
          if (e < 0.03) continue;
          ctx.globalAlpha = Math.min(1, e);
          const grow = e * pad;
          ctx.fillRect(i * cell + pad - grow, j * cell + pad - grow, size + grow * 2, size + grow * 2);
        }
      }
      ctx.globalAlpha = 1;
      if (visible && !reduceMotion) raf = requestAnimationFrame(draw);
    }

    const move = (e) => {
      const r = cv.getBoundingClientRect();
      ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; ptr.on = true;
    };
    const leave = () => { ptr.on = false; };
    const down = (e) => {
      const r = cv.getBoundingClientRect();
      ripples.push({ x: e.clientX - r.left, y: e.clientY - r.top, t: 0, s: 1 });
    };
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
      host.addEventListener('pointerdown', down);
    }
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', leave);
      host.removeEventListener('pointerdown', down);
    };
  }, []);

  return <canvas className="matrix" ref={ref} aria-hidden="true" />;
}
