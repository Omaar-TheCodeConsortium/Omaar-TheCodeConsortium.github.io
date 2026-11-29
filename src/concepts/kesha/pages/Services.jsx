import { Link } from 'react-router-dom';
import { Photo } from '../Media.jsx';
import { GROUPS, SERVICES, formatMinutes, formatRange } from '../data.js';
import { PATHS, bookPath } from '../site.js';

const PHOTOS = {
  cuts: { name: 'service-cut', alt: 'A sleek, freshly cut dark bob seen from behind' },
  colour: { name: 'service-colour', alt: 'Long waved hair with a copper and caramel balayage' },
  beard: { name: 'service-beard', alt: 'A man in profile with a skin fade and a sharply shaped beard' },
  occasion: { name: 'service-bridal', alt: 'A bride’s low bun with jasmine flowers and a gold ornament' },
};
const ORDER = ['cuts', 'colour', 'care', 'beard', 'occasion'];

export default function Services() {
  const groups = ORDER.map((id) => GROUPS.find((group) => group.id === id));
  return (
    <>
      <header className="kh-page-head" data-tone="white">
        <div className="kh-wrap">
          <p className="kh-kicker">Services and prices</p>
          <h1 className="kh-h1">Everything we do, priced upfront.</h1>
          <p className="kh-lede">The price depends on who you see. Our founder charges a little more, our junior barber a little less. You see the exact price before you book.</p>
          <nav className="kh-jump" aria-label="Jump to">
            {groups.map((group) => (
              <a key={group.id} href={`#${group.id}`}>
                {group.name}
              </a>
            ))}
          </nav>
        </div>
      </header>

      {groups.map((group, i) => (
        <section key={group.id} id={group.id} className="kh-band kh-menu-group" data-tone={i % 2 ? 'black' : 'white'} aria-labelledby={`kh-g-${group.id}`}>
          <div className="kh-wrap kh-menu-grid">
            <div className="kh-menu-side">
              <h2 id={`kh-g-${group.id}`} className="kh-h2">
                {group.name}
              </h2>
              <p className="kh-menu-line">{group.line}</p>
              {PHOTOS[group.id] ? <Photo name={PHOTOS[group.id].name} alt={PHOTOS[group.id].alt} className="kh-menu-photo" /> : null}
            </div>
            <ul className="kh-menu-list">
              {SERVICES.filter((service) => service.group === group.id).map((service) => (
                <li key={service.id} className="kh-item">
                  <div className="kh-item-text">
                    <h3>{service.name}</h3>
                    <p>{service.line}</p>
                  </div>
                  <p className="kh-item-meta">
                    <strong>{formatRange(service)}</strong>
                    <span>{formatMinutes(service.minutes)}</span>
                  </p>
                  <Link to={bookPath({ service: service.id })} className="kh-item-book" aria-label={`Book ${service.name}`}>
                    Book
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}

      <section className="kh-band kh-cta" data-tone="red" aria-labelledby="kh-cta-title">
        <div className="kh-wrap">
          <h2 id="kh-cta-title" className="kh-h2">
            Not sure what to ask for?
          </h2>
          <p className="kh-lede">Book a cut and tell us in the chair. We’ll talk it through before anything is cut or coloured.</p>
          <Link to={PATHS.book} className="kh-btn kh-btn--black">
            Book a time
          </Link>
        </div>
      </section>
    </>
  );
}
