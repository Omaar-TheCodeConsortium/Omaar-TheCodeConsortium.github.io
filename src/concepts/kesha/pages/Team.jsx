import { Link } from 'react-router-dom';
import { Photo } from '../Media.jsx';
import { TEAM } from '../data.js';
import { nextFree } from '../diary.js';
import { useKesha } from '../store.js';
import { formatTime, whenWord } from '../time.js';
import { bookPath } from '../site.js';

// Portraits hung like prints in a gallery, each with a small label beside it, as in a museum.
const FRAMES = ['arch', 'rect', 'round', 'tall', 'rect', 'arch'];
const DAYS = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];

export default function Team() {
  const { nowInfo, bookings } = useKesha();
  return (
    <>
      <header className="kh-page-head" data-tone="apricot">
        <div className="kh-wrap">
          <p className="kh-kicker">Our team</p>
          <h1 className="kh-h1">Six people. Six chairs.</h1>
          <p className="kh-lede">Led by Tharushi, who opened Kesha in 2019. Pick the person, or let us pick whoever is free first.</p>
        </div>
      </header>

      <section className="kh-band kh-gallery" data-tone="white" aria-label="The team">
        <ul className="kh-wrap kh-gallery-list">
          {TEAM.map((person, i) => {
            const next = nowInfo ? nextFree(person.id, 30, nowInfo, bookings) : null;
            return (
              <li key={person.id} id={person.id} className={`kh-hung kh-print--${FRAMES[i]}`}>
                <Photo name={`team-${person.id}`} alt={person.name} className="kh-print-photo" />
                <div className="kh-plaque">
                  <h2 className="kh-h3">{person.name}</h2>
                  <p className="kh-plaque-role">
                    {person.role}
                    {person.level === 'junior' ? ' · junior prices' : ''}
                  </p>
                  <p className="kh-plaque-good">{person.specialties.join(' · ')}</p>
                  <blockquote>“{person.quote}”</blockquote>
                  <p className="kh-plaque-next">
                    {next ? `Next free ${whenWord(next.date, nowInfo.date).replace(/^on /, '')}, ${formatTime(next.start)}` : 'Checking the diary…'}
                    <span> · off on {DAYS[person.off]}</span>
                  </p>
                  <Link to={bookPath({ stylist: person.id })} className="kh-btn kh-btn--red kh-btn--small">
                    Book with {person.first}
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
