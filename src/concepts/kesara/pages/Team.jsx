import { Link } from 'react-router-dom';
import { Photo } from '../Media.jsx';
import { LEVELS, TEAM, initialsOf } from '../data.js';
import { nextFree } from '../diary.js';
import { useKesara } from '../store.js';
import { formatTime, dayPhrase } from '../time.js';
import { bookPath, stylistPath } from '../site.js';

export default function Team() {
  const { nowInfo, bookings } = useKesara();
  return (
    <div className="ks-page">
      <header className="ks-page-head">
        <p className="ks-eyebrow">The team</p>
        <h1 className="ks-h1">
          Six chairs, <em>six specialists.</em>
        </h1>
        <p className="ks-lede">Everyone here is very good at a few things, rather than fine at everything. Book the person for the job, or take whoever’s free first.</p>
      </header>

      <ul className="ks-team">
        {TEAM.map((person, index) => {
          const next = nextFree(person.id, 30, nowInfo, bookings);
          return (
            <li key={person.id} className="ks-team-card" data-flip={index % 2 ? '' : undefined}>
              <Link to={stylistPath(person.id)} className="ks-team-photo ks-person" tabIndex={-1} aria-hidden="true">
                <span className="ks-person-photo">
                  <Photo name={`team-${person.id}`} alt="" shape="portrait" initials={initialsOf(person.name)} label="" />
                </span>
              </Link>
              <div className="ks-team-body">
                <p className="ks-eyebrow">
                  {LEVELS[person.level].label} · since {person.since}
                </p>
                <h2 className="ks-h2">
                  <Link to={stylistPath(person.id)}>{person.name}</Link>
                </h2>
                <p className="ks-team-role">{person.role}</p>
                <blockquote className="ks-team-quote">“{person.quote}”</blockquote>
                <ul className="ks-tags" aria-label="Best at">
                  {person.specialties.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <p className="ks-team-next">{nowInfo ? (next ? `Next free ${dayPhrase(next.date, nowInfo.date)} at ${formatTime(next.start)}` : 'Fully booked for two weeks') : ' '}</p>
                <div className="ks-row">
                  <Link to={bookPath({ stylist: person.id })} className="ks-btn ks-btn--red">
                    Book with {person.first}
                  </Link>
                  <Link to={stylistPath(person.id)} className="ks-link">
                    {person.first}’s week and reviews
                  </Link>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
