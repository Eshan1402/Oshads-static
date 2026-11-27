import { useEffect, useRef, useState } from 'react';
import { ScrollTrigger, scrollToId, lenis } from '../lib/motion.js';

export const LINKS = [
  ['services', 'Services'],
  ['process', 'Process'],
  ['work', 'Work'],
  ['about', 'About'],
];

// Official OshAds logo, served from the current site. Copy it into client/public before the old site goes offline.
export const LOGO_SRC = 'https://oshads.com/wp-content/uploads/2021/07/Oshads-Logo_20250722_190439_0000-e1753961820756.png';

// The logo has black ink, which vanishes on the dark site. A second copy, filtered to keep only the
// non-blue (black) pixels and paint them white, sits on top; the brand blue shows through untouched.
export function LogoInkFilter() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <filter id="logo-ink-white" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 -2.2 1 0" />
      </filter>
    </svg>
  );
}

export function Logo() {
  return (
    <span className="logo">
      <img src={LOGO_SRC} alt="OshAds, driven by results" width="934" height="330" />
      <img src={LOGO_SRC} alt="" aria-hidden="true" className="logo__ink" width="934" height="330" />
    </span>
  );
}

export default function Nav() {
  const ref = useRef(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const st = ScrollTrigger.create({
      start: 'top -40',
      onToggle: (self) => ref.current?.classList.toggle('is-solid', self.isActive),
    });
    return () => st.kill();
  }, []);

  useEffect(() => {
    open ? lenis?.stop() : lenis?.start();
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const go = (id) => (e) => { setOpen(false); scrollToId(e, id); };

  return (
    <header className={`nav${open ? ' is-open' : ''}`} ref={ref}>
      <a href="#top" className="nav__brand" onClick={go('top')} aria-label="OSHADS home"><Logo /></a>
      <nav className="nav__links" aria-label="Primary">
        {LINKS.map(([id, label]) => <a key={id} href={`#${id}`} onClick={go(id)}>{label}</a>)}
      </nav>
      <a href="#contact" className="btn btn--solid nav__cta" onClick={go('contact')}>Book a call</a>
      <button
        className="nav__burger"
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        aria-controls="menu"
        onClick={() => setOpen((v) => !v)}
      >
        <span /><span />
      </button>
      <div id="menu" className="menu" aria-hidden={!open}>
        {[...LINKS, ['contact', 'Book a call']].map(([id, label], i) => (
          <a key={id} href={`#${id}`} onClick={go(id)} style={{ '--i': i }} tabIndex={open ? 0 : -1}>{label}</a>
        ))}
        <p className="menu__foot" style={{ '--i': 5 }}>support@oshads.com</p>
      </div>
    </header>
  );
}
