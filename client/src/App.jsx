import { useRef } from 'react';
import { gsap, useGSAP } from './lib/motion.js';
import Nav, { LogoInkFilter } from './components/Nav.jsx';
import Hero from './components/Hero.jsx';
import Billboard from './components/Billboard.jsx';
import Manifesto from './components/Manifesto.jsx';
import Signal from './components/Signal.jsx';
import Services from './components/Services.jsx';
import Achievements from './components/Achievements.jsx';
import Work from './components/Work.jsx';
import ClickPlatform from './components/ClickPlatform.jsx';
import Contact from './components/Contact.jsx';
import Footer from './components/Footer.jsx';

export default function App() {
  const bar = useRef(null);
  useGSAP(() => {
    gsap.to(bar.current, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
  });

  return (
    <>
      <div className="progress" ref={bar} aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <LogoInkFilter />
      <Nav />
      <main>
        <Hero />
        <Billboard />
        <Manifesto />
        <Signal />
        <Services />
        <Achievements />
        <Work />
        <ClickPlatform />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
