import { Link } from 'react-router-dom';
import Kit from '../Kit.jsx';
import { Photo } from '../Media.jsx';
import { PATHS } from '../site.js';

const FACTS = [
  { title: 'Six chairs, two floors', text: 'Four barber chairs downstairs, two styling chairs and the colour bar upstairs, all in daylight from the big windows onto the lane.' },
  { title: 'A private room', text: 'Upstairs, with a door that closes, for ladies who cover, brides getting ready and anyone who’d rather not be on show.' },
  { title: 'Step-free, with help on the stairs', text: 'The ground floor is level from the street. If you need the upstairs room and can’t manage the stairs, we bring the work down.' },
  { title: 'Parking', text: 'Two spaces in front, kept for appointments. WhatsApp us when you’re five minutes away and we’ll hold one.' },
  { title: 'Paying', text: 'Card, cash or a bank app at the desk, after the work is done. No deposit, except for bridal days.' },
  { title: 'Quiet appointments', text: 'Ask for one when you book and the music goes down and nobody makes small talk.' },
];

const CLEAN = [
  'Clippers are brushed, sprayed and left for ten minutes between every client. Each barber has two sets, so nobody waits.',
  'Combs and brushes go into disinfectant after each use. You’ll see them come out of the jar.',
  'Razor blades and neck strips are single-use, opened in front of you.',
  'Towels and capes are washed at 90°C. We never reuse a cape without washing it.',
  'Chairs and basins are wiped down after every appointment, and the whole floor is cleaned at close.',
];

export default function Studio() {
  return (
    <div className="ks-page ks-studio">
      <header className="ks-page-head">
        <p className="ks-eyebrow">The studio</p>
        <h1 className="ks-h1">
          A white house on Horton Place, <em>with six chairs in it.</em>
        </h1>
        <p className="ks-lede">Kesara moved into 27 Horton Place in 2022: a two-storey house we stripped back to white walls, polished concrete and big windows onto the lane, so every chair works in daylight.</p>
      </header>

      <div className="ks-gallery">
        <Photo name="space-chairs" alt="Black barber chairs in a row facing tall mirrors in a bright white room" shape="wide" className="ks-gallery-a" label="Photograph: the chairs" />
        <Photo name="space-front" alt="The salon’s white two-storey front on Horton Place, with black-framed glass windows and a frangipani tree" shape="portrait" className="ks-gallery-b" label="Photograph: the front" />
        <Photo name="space-wash" alt="A black wash basin and reclining chair against a white wall, with folded towels and a plant" shape="portrait" className="ks-gallery-c" label="Photograph: the wash area" />
      </div>

      <section className="ks-band" aria-labelledby="ks-facts-title">
        <div className="ks-section-head">
          <p className="ks-eyebrow">Before you come</p>
          <h2 id="ks-facts-title" className="ks-h2">
            The things people ask <em>on the phone.</em>
          </h2>
        </div>
        <dl className="ks-facts">
          {FACTS.map((fact) => (
            <div key={fact.title}>
              <dt>{fact.title}</dt>
              <dd>{fact.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Kit id="studio-kit" heading="The tools, and how each is looked after." />

      <section className="ks-band" aria-labelledby="ks-clean-title">
        <div className="ks-section-head">
          <p className="ks-eyebrow">Between every client</p>
          <h2 id="ks-clean-title" className="ks-h2">
            Clean, <em>in five steps you can watch.</em>
          </h2>
        </div>
        <ol className="ks-clean">
          {CLEAN.map((line, i) => (
            <li key={line}>
              <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <p>{line}</p>
            </li>
          ))}
        </ol>
        <div className="ks-row">
          <Link to={PATHS.book} className="ks-btn ks-btn--red">
            Book a chair
          </Link>
        </div>
      </section>
    </div>
  );
}
