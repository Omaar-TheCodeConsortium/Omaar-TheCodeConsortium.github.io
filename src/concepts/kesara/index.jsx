import '@fontsource-variable/bodoni-moda/opsz.css';
import '@fontsource-variable/bodoni-moda/opsz-italic.css';
import '@fontsource-variable/instrument-sans/wdth.css';
import './kesara.css';
import { Link, Route, Routes } from 'react-router-dom';
import { CONCEPTS } from '../registry.js';
import ConceptShell from '../ConceptShell.jsx';
import Layout from './Layout.jsx';
import { TEAM } from './data.js';
import { PATHS } from './site.js';
import Home from './pages/Home.jsx';
import Services from './pages/Services.jsx';
import Team from './pages/Team.jsx';
import Stylist from './pages/Stylist.jsx';
import Book from './pages/Book.jsx';
import Bookings from './pages/Bookings.jsx';
import Studio from './pages/Studio.jsx';
import Reviews from './pages/Reviews.jsx';

const concept = CONCEPTS.find((entry) => entry.slug === 'kesara');

const page = (element) => <Layout>{element}</Layout>;

function NotFound() {
  return (
    <Layout>
      <section className="ks-page ks-page-head">
        <p className="ks-eyebrow">Not found</p>
        <h1 className="ks-h1">
          Nothing in <em>this chair.</em>
        </h1>
        <p className="ks-lede">The page you asked for isn’t on this site.</p>
        <Link to={PATHS.home} className="ks-btn ks-btn--red">
          Back to the home page
        </Link>
      </section>
    </Layout>
  );
}

export default function Kesara() {
  return (
    <ConceptShell concept={concept}>
      <Routes>
        <Route index element={page(<Home />)} />
        <Route path="services" element={page(<Services />)} />
        <Route path="team" element={page(<Team />)} />
        {TEAM.map((person) => (
          <Route key={person.id} path={`team/${person.id}`} element={page(<Stylist key={person.id} person={person} />)} />
        ))}
        <Route path="book" element={page(<Book />)} />
        <Route path="my-booking" element={page(<Bookings />)} />
        <Route path="studio" element={page(<Studio />)} />
        <Route path="reviews" element={page(<Reviews />)} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </ConceptShell>
  );
}
