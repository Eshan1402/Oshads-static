import { useRef } from 'react';
import { gsap, useGSAP } from '../lib/motion.js';

// Placeholder projects and images: replace with real OSHADS case studies before launch.
const PROJECTS = [
  ['Fashion label launch', 'Paid social, Influencer', 'oshads-work-fashion'],
  ['D2C skincare brand', 'Performance creative', 'oshads-work-skincare'],
  ['Real estate developer', 'PPC, Funnel optimization', 'oshads-work-realestate'],
  ['EdTech platform', 'SEO, Content', 'oshads-work-edtech'],
  ['Restaurant group', 'Branding, Motion', 'oshads-work-restaurant'],
];

export default function Work() {
  const root = useRef(null);
  const track = useRef(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
      const distance = () => track.current.scrollWidth - window.innerWidth;
      const pan = gsap.to(track.current, {
        x: () => -distance(), ease: 'none',
        scrollTrigger: {
          trigger: root.current, start: 'top top', end: () => `+=${distance()}`,
          pin: true, scrub: 1, invalidateOnRefresh: true,
        },
      });
      gsap.utils.toArray('.proj').forEach((el) => {
        gsap.fromTo(el.querySelector('img'), { scale: 1.25 }, {
          scale: 1, ease: 'none',
          scrollTrigger: { trigger: el, containerAnimation: pan, start: 'left right', end: 'right left', scrub: true },
        });
        gsap.fromTo(el, { autoAlpha: 0.35 }, {
          autoAlpha: 1, ease: 'none',
          scrollTrigger: { trigger: el, containerAnimation: pan, start: 'left 95%', end: 'left 45%', scrub: true },
        });
      });
    });
    return () => mm.revert();
  }, { scope: root });

  return (
    <section id="work" className="work" ref={root}>
      <div className="work__track" ref={track}>
        <div className="work__intro">
          <h2 className="h2">Campaigns built to perform.</h2>
          <p className="lead">Our portfolio spans industries, niches and global markets. Every project is measured by the growth it creates.</p>
        </div>
        {PROJECTS.map(([title, tags, seed]) => (
          <article className="proj" key={title}>
            <div className="proj__media">
              <img src={`https://picsum.photos/seed/${seed}/1600/1100?grayscale`} alt={`${title} campaign`} loading="lazy" />
            </div>
            <div className="proj__meta">
              <h3>{title}</h3>
              <p>{tags}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
