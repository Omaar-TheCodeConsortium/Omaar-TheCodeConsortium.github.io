import { Link } from 'react-router-dom';
import Hero from '../Hero.jsx';
import { Photo } from '../Media.jsx';
import { REVIEWS, REVIEW_TOTALS, SERVICES, TEAM, formatPrice, priceRange, serviceById, stylistById } from '../data.js';
import { LEAD, freeOnDate, nextFree, shopDay } from '../diary.js';
import { useKesha } from '../store.js';
import { addDays, dayName, formatTime, whenWord } from '../time.js';
import { PATHS, bookPath } from '../site.js';

const SLOT = 30; // the home page offers half-hour starts, long enough for a cut
const SHOWN = 14;

// The four things most people come in for, each with its lowest price.
const fromPrice = (groups) => Math.min(...SERVICES.filter((service) => groups.includes(service.group)).map((service) => priceRange(service)[0]));
const TILES = [
  { photo: 'service-cut', name: 'Cut and style', groups: ['cuts'], anchor: 'cuts', alt: 'A sleek, freshly cut dark bob seen from behind' },
  { photo: 'service-colour', name: 'Colour', groups: ['colour'], anchor: 'colour', alt: 'Long waved hair with a copper and caramel balayage' },
  { photo: 'service-beard', name: 'Beard and shave', groups: ['beard'], anchor: 'beard', alt: 'A man in profile with a skin fade and a sharply shaped beard' },
  { photo: 'service-bridal', name: 'Bridal', groups: ['occasion'], anchor: 'occasion', alt: 'A bride’s low bun with jasmine flowers and a gold ornament' },
];

// Shapes for the portraits on the team wall, so it reads like prints hung in a gallery.
const FRAMES = ['arch', 'rect', 'round', 'tall', 'rect', 'arch'];
const PICKED = ['r2', 'r4', 'r1'];

// Half-hour start times on the first day with a few left: free ones can be tapped, taken ones are grey.
function useFreeTimes() {
  const { nowInfo, bookings } = useKesha();
  if (!nowInfo) return null;
  const ids = TEAM.map((person) => person.id);
  for (let i = 0; i < 7; i += 1) {
    const date = addDays(nowInfo.date, i);
    const shop = shopDay(date);
    if (!shop.open) continue;
    const free = new Map(freeOnDate(ids, date, SLOT, nowInfo, bookings).map((slot) => [slot.start, slot.who]));
    const earliest = i === 0 ? Math.ceil((nowInfo.minutes + LEAD) / SLOT) * SLOT : shop.open;
    const times = [];
    for (let t = Math.max(shop.open, earliest); t + SLOT <= shop.close; t += SLOT) times.push({ start: t, who: free.get(t) ?? [] });
    if (times.filter((time) => time.who.length).length >= 3) return { date, offset: i, times: times.slice(0, SHOWN) };
  }
  return null;
}

function FreeTimes() {
  const day = useFreeTimes();
  const label = !day ? 'Free today' : day.offset === 0 ? 'Free today' : day.offset === 1 ? 'Free tomorrow' : `Free on ${dayName(day.date)}`;
  return (
    <section className="kh-band kh-free" data-tone="white" aria-labelledby="kh-free-title">
      <div className="kh-wrap">
        <p className="kh-kicker">{label}</p>
        <h2 id="kh-free-title" className="kh-h2">
          Pick a time.
          <br />
          No waiting for your turn.
        </h2>
        {day ? (
          <ul className="kh-chips" aria-label={label}>
            {day.times.map((time) =>
              time.who.length ? (
                <li key={time.start}>
                  <Link className="kh-chip" to={bookPath({ date: day.date, start: time.start })}>
                    {formatTime(time.start)}
                  </Link>
                </li>
              ) : (
                <li key={time.start}>
                  <span className="kh-chip kh-chip--taken">
                    {formatTime(time.start)}
                    <span className="kh-sr">, taken</span>
                  </span>
                </li>
              ),
            )}
          </ul>
        ) : (
          <p className="kh-muted">Loading today’s times…</p>
        )}
        <p className="kh-free-foot">
          <span className="kh-key">
            <i aria-hidden="true"></i> Taken
          </span>
          <Link to={PATHS.book} className="kh-arrow">
            See every day
          </Link>
        </p>
      </div>
    </section>
  );
}

function Services() {
  return (
    <section className="kh-band kh-tiles-band" data-tone="black" aria-labelledby="kh-what-title">
      <div className="kh-wrap">
        <div className="kh-band-head">
          <h2 id="kh-what-title" className="kh-h2">
            What we do
          </h2>
          <Link to={PATHS.services} className="kh-arrow">
            All prices
          </Link>
        </div>
        <ul className="kh-tiles">
          {TILES.map((tile) => (
            <li key={tile.photo}>
              <Link to={`${PATHS.services}#${tile.anchor}`} className="kh-tile">
                <Photo name={tile.photo} alt={tile.alt} className="kh-tile-photo" />
                <span className="kh-tile-name">{tile.name}</span>
                <span className="kh-tile-price">from {formatPrice(fromPrice(tile.groups))}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function TeamWall() {
  const { nowInfo, bookings } = useKesha();
  return (
    <section className="kh-band kh-wall-band" data-tone="apricot" aria-labelledby="kh-team-title">
      <div className="kh-wrap">
        <div className="kh-band-head">
          <h2 id="kh-team-title" className="kh-h2">
            Our team
          </h2>
          <Link to={PATHS.team} className="kh-arrow">
            Meet all six
          </Link>
        </div>
        <ul className="kh-wall">
          {TEAM.map((person, i) => {
            const next = nowInfo ? nextFree(person.id, SLOT, nowInfo, bookings) : null;
            return (
              <li key={person.id} className={`kh-print kh-print--${FRAMES[i]}`}>
                <Link to={`${PATHS.team}#${person.id}`}>
                  <Photo name={`team-${person.id}`} alt={person.name} className="kh-print-photo" />
                  <span className="kh-label">
                    <strong>{person.first}</strong>
                    <span>{person.specialties[0]}</span>
                    {next ? (
                      <span className="kh-label-next">
                        Free {whenWord(next.date, nowInfo.date).replace(/^on /, '')} {formatTime(next.start)}
                      </span>
                    ) : null}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function Trust() {
  return (
    <section className="kh-band kh-trust" data-tone="grey" aria-labelledby="kh-trust-title">
      <div className="kh-wrap kh-trust-grid">
        <div>
          <h2 id="kh-trust-title" className="kh-score">
            {REVIEW_TOTALS.average}
            <span className="kh-sr"> out of 5</span>
          </h2>
          <p className="kh-score-line">
            from {REVIEW_TOTALS.count.toLocaleString('en-US')} reviews
            <br />
            since 2019
          </p>
          <Link to={PATHS.reviews} className="kh-arrow">
            Read them all
          </Link>
        </div>
        <ul className="kh-quotes">
          {PICKED.map((id) => {
            const review = REVIEWS.find((each) => each.id === id);
            return (
              <li key={id}>
                <blockquote>“{review.text}”</blockquote>
                <p>
                  {review.name}, {serviceById(review.service).name.toLowerCase()} with {stylistById(review.stylist).first}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <FreeTimes />
      <Services />
      <TeamWall />
      <Trust />
    </>
  );
}
