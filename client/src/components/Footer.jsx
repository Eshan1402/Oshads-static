import { useRef } from 'react';
import { gsap, useGSAP, reduceMotion, scrollToId } from '../lib/motion.js';
import { LINKS, Logo } from './Nav.jsx';
import Horizon from './Horizon.jsx';

export default function Footer() {
  const root = useRef(null);

  useGSAP(() => {
    if (reduceMotion) return;
    gsap.from('.footer__word span', {
      yPercent: 100, duration: 1.4, stagger: 0.05, ease: 'expo.out',
      scrollTrigger: { trigger: '.footer__word', start: 'top 95%' },
    });
  }, { scope: root });

  return (
    <footer className="footer" ref={root}>
      <Horizon />
      <div className="footer__grid">
        <div className="footer__brand"><Logo /></div>
        <div>
          <h3>Company</h3>
          <ul>
            {[...LINKS, ['contact', 'Contact']].map(([id, label]) => (
              <li key={id}><a href={`#${id}`} onClick={(e) => scrollToId(e, id)}>{label}</a></li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Policies</h3>
          <ul>
            <li><a href="/privacy-policy/">Privacy Policy</a></li>
            <li><a href="/terms-conditions/">Terms & Conditions</a></li>
            <li><a href="/refund-policy/">Refund Policy</a></li>
          </ul>
        </div>
        <div>
          <h3>Registered office</h3>
          <address>
            Oshads Media LLC<br />
            16192 Coastal Highway<br />
            Lewes, Sussex County<br />
            Delaware 19958, USA
          </address>
        </div>
        <div>
          <h3>Contact</h3>
          <a href="mailto:support@oshads.com">support@oshads.com</a>
        </div>
      </div>
      <p className="footer__word" aria-hidden="true">
        {'OshAds'.split('').map((c, i) => <span key={i}>{c}</span>)}
      </p>
      <div className="footer__base">
        <span>© {new Date().getFullYear()} Oshads. All rights reserved.</span>
        <span>Driven by results.</span>
      </div>
    </footer>
  );
}
