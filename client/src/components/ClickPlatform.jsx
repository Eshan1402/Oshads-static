import { ArrowBtn } from './Hero.jsx';

export default function ClickPlatform() {
  return (
    <section className="click section" aria-labelledby="click-title">
      <div>
        <p className="eyebrow">Our platform</p>
        <h2 className="h2" id="click-title">Discover apps worth installing.</h2>
      </div>
      <div className="click__body">
        <p className="lead">
          click.oshads.com is our own app discovery platform. Every app is checked by our team and links only to its
          official store, with free browser games and Osh coin rewards on selected installs. For brands, it puts your
          app in front of people ready to install.
        </p>
        <ArrowBtn href="https://click.oshads.com/">Visit click.oshads.com</ArrowBtn>
      </div>
    </section>
  );
}
