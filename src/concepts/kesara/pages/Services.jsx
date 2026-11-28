import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { GROUPS, SERVICES, formatMinutes, formatRange, stylistById } from '../data.js';
import { gsap, reducedMotion, useGSAP } from '../motion.js';
import { bookPath } from '../site.js';

const LONGEST = Math.max(...SERVICES.map((service) => service.minutes));

export default function Services() {
  const root = useRef(null);

  // Each service's time in the chair is a bar, which grows to its length as the group comes into view.
  useGSAP(
    () => {
      if (reducedMotion()) return;
      root.current.querySelectorAll('.ks-menu-group').forEach((group) => {
        gsap.from(group.querySelectorAll('.ks-dur span'), {
          scaleX: 0,
          transformOrigin: '0% 50%',
          duration: 1.3,
          ease: 'expo.out',
          stagger: 0.05,
          scrollTrigger: { trigger: group, start: 'top 80%' },
        });
      });
    },
    { scope: root },
  );

  return (
    <div className="ks-page" ref={root}>
      <header className="ks-page-head">
        <p className="ks-eyebrow">Services and prices</p>
        <h1 className="ks-h1">
          What it costs, <em>and how long you’re in the chair.</em>
        </h1>
        <p className="ks-lede">
          Prices depend on who you book: Shehan charges founder’s rates, Ravindu junior ones, and everyone else sits between. The range shows both ends. Pay at the salon, by card or
          cash.
        </p>
        <nav className="ks-chips" aria-label="Groups">
          {GROUPS.map((group) => (
            <a key={group.id} href={`#${group.id}`} className="ks-chip">
              {group.name}
            </a>
          ))}
        </nav>
      </header>

      {GROUPS.map((group) => (
        <section key={group.id} id={group.id} className="ks-menu-group" aria-labelledby={`${group.id}-title`}>
          <div className="ks-menu-head">
            <h2 id={`${group.id}-title`} className="ks-h2">
              {group.name}
            </h2>
            <p>{group.line}</p>
          </div>
          <ul className="ks-menu-list">
            {SERVICES.filter((service) => service.group === group.id).map((service) => (
              <li key={service.id} className="ks-menu-item">
                <div className="ks-menu-main">
                  <h3>{service.name}</h3>
                  <p>{service.line}</p>
                  <p className="ks-menu-who">With {service.who.map((id) => stylistById(id).first).join(', ')}</p>
                </div>
                <div className="ks-menu-time">
                  <span className="ks-dur" aria-hidden="true">
                    <span style={{ width: `${(service.minutes / LONGEST) * 100}%` }}></span>
                  </span>
                  <span>{formatMinutes(service.minutes)}</span>
                </div>
                <p className="ks-menu-price">{formatRange(service)}</p>
                <Link to={bookPath({ service: service.id })} className="ks-btn ks-btn--line ks-btn--small">
                  Book<span className="sr-only"> {service.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
