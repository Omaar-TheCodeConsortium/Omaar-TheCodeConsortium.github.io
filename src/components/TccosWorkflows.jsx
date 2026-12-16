import { useState } from 'react';
import TccosClip from './TccosClip.jsx';
import { TEXT_LINK } from './ProductBits.jsx';

// The films under the demo. Each runs the real app; the names of its steps are lit as the film reaches them.
const FILMS = {
  cv: {
    path: '/recruitment',
    title: 'A CV goes in. An applicant comes out.',
    text: 'Add a CV and the system reads it: name, contact details, skills and every past job. Nobody types it in, and the applicant is on the hiring board in seconds.',
    steps: ['The CV arrives', 'It is read from top to bottom', 'The form fills itself in', 'The applicant is on the board, work history included'],
    alt: 'TCC OS reading a sample CV: the page is scanned, the details fly into the applicant form, and the applicant appears on the hiring board.',
  },
  ask: {
    path: '/kpi',
    title: 'Ask a question, get the answer',
    text: 'Managers type what they want to know, the way they would ask a colleague.',
    steps: ['Type a question', 'It looks through the results', 'The answer comes back as a table'],
    alt: 'A manager asks TCC OS who handled the most calls this month and gets a ranked table, then asks about one person’s week.',
  },
  trends: {
    path: '/kpi',
    title: 'See what moves together',
    text: 'Put up to four measures on one chart, then see who is leading the team.',
    steps: ['Choose what to compare', 'Read the lines day by day', 'See who is ahead'],
    alt: 'TCC OS performance screen: calls, solved issues and callbacks drawn on one chart, then a leaderboard for each measure.',
  },
  buy: {
    path: '/inventory/procurement',
    title: 'From three quotes to three headsets in stock',
    text: 'Compare what suppliers charge, approve one, and the order is written for you. When the delivery comes, each item gets its own tag and is tracked from that day on.',
    steps: ['Compare the quotes', 'Approve one, and the order is made', 'Check the delivery in', 'Each item is in the equipment list'],
    alt: 'TCC OS purchasing: the lowest of three headset quotes is approved, the purchase order is received, and three tagged headsets join the equipment list.',
  },
  money: {
    path: '/accounting',
    title: 'Month-end figures, ready to file',
    text: 'What the company owes in EPF, ETF and income tax, taken straight from the payslips.',
    steps: ['Pick the month', 'See the full cost of staff', 'Save the EPF and ETF files'],
    alt: 'TCC OS finance report: the total cost of staff, the EPF, ETF and tax owed, and a line for each employee.',
  },
  cards: {
    path: '/utilities/id-studio',
    title: 'Staff cards in your own colours',
    text: 'Design the card once. Everyone’s is filled in from their record, ready for the printer.',
    steps: ['Set the colours', 'Choose what goes on it', 'Make everyone’s cards'],
    alt: 'TCC OS card studio: the staff card changes colour as it is designed, then a card is made for every employee.',
  },
};

function Film({ id, open, layout = 'stack' }) {
  const film = FILMS[id];
  const [step, setStep] = useState(-1);
  const words = (
    <div className={layout === 'stack' ? 'grid gap-x-10 gap-y-6 pb-8 xl:grid-cols-2' : 'flex flex-col justify-center gap-8'}>
      <div>
        <h3 className={`font-bold tracking-tight ${layout === 'stack' ? 'text-2xl md:text-3xl' : 'text-3xl md:text-4xl'}`}>{film.title}</h3>
        <p className="max-w-md pt-4 text-gray-600 md:text-lg">{film.text}</p>
      </div>
      <ol className="relative self-start pl-6">
        <span aria-hidden="true" className="absolute bottom-2 left-0 top-2 w-0.5 bg-gray-200" />
        <span
          aria-hidden="true"
          className="absolute bottom-2 left-0 top-2 w-0.5 origin-top bg-black transition-transform duration-700 ease-out motion-reduce:transition-none"
          style={{ transform: `scaleY(${(step + 1) / film.steps.length})` }}
        />
        {film.steps.map((name, i) => (
          <li key={name} className={`py-1.5 transition-colors duration-300 ${i === step ? 'font-semibold text-black' : 'text-gray-600'}`}>
            {name}
          </li>
        ))}
      </ol>
    </div>
  );
  const screen = (
    <div className="min-w-0">
      <TccosClip
        id={id}
        alt={film.alt}
        onStep={setStep}
        controls={
          <button type="button" onClick={() => open(film.path)} className={`${TEXT_LINK} min-h-11 text-sm`}>
            Try this in the demo
          </button>
        }
      />
    </div>
  );
  if (layout === 'stack') {
    return (
      <div className="flex min-w-0 flex-col justify-between p-6 md:p-12">
        {words}
        {screen}
      </div>
    );
  }
  return (
    <div className={`grid gap-10 p-6 md:p-12 lg:items-center lg:gap-16 ${layout === 'right' ? 'lg:grid-cols-[minmax(0,4fr)_minmax(0,9fr)]' : 'lg:grid-cols-[minmax(0,9fr)_minmax(0,4fr)]'}`}>
      {layout === 'right' ? words : <div className="min-w-0 lg:order-2">{words}</div>}
      {screen}
    </div>
  );
}

export default function TccosWorkflows({ open, frameClass }) {
  const pair = 'grid border-t border-gray-300 lg:grid-cols-2 [&>*+*]:border-t [&>*+*]:border-gray-300 lg:[&>*+*]:border-l lg:[&>*+*]:border-t-0';
  return (
    <section aria-labelledby="films-title" className={`${frameClass} border-b border-gray-300`}>
      <div className="grid gap-x-16 gap-y-6 p-6 md:p-16 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-end">
        <h2 id="films-title" className="text-balance text-4xl font-bold tracking-tight md:text-6xl">
          Watch it do the work
        </h2>
        <p className="max-w-md text-gray-600 md:text-lg">Six jobs from start to finish, done by the real app with sample data. The AI replies are simulated here.</p>
      </div>
      <div className="border-t border-gray-300">
        <Film id="cv" open={open} layout="right" />
      </div>
      <div className={pair}>
        <Film id="ask" open={open} />
        <Film id="trends" open={open} />
      </div>
      <div className="border-t border-gray-300">
        <Film id="buy" open={open} layout="left" />
      </div>
      <div className={pair}>
        <Film id="money" open={open} />
        <Film id="cards" open={open} />
      </div>
    </section>
  );
}
