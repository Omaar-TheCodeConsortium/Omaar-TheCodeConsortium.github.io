import '@fontsource-variable/outfit/wght.css';
import './kesha.css';
import { Link, Route, Routes } from 'react-router-dom';
import { CONCEPTS } from '../registry.js';
import ConceptShell from '../ConceptShell.jsx';
import Layout from './Layout.jsx';
import { PATHS } from './site.js';
import Home from './pages/Home.jsx';
import Services from './pages/Services.jsx';
import Team from './pages/Team.jsx';
import Book from './pages/Book.jsx';
import Bookings from './pages/Bookings.jsx';
import Reviews from './pages/Reviews.jsx';

const concept = CONCEPTS.find((entry) => entry.slug === 'kesha');

const page = (element) => <Layout>{element}</Layout>;

function NotFound() {
  return (
    <Layout>
      <header className="kh-page-head" data-tone="red">
        <div className="kh-wrap">
          <p className="kh-kicker">Not found</p>
          <h1 className="kh-h1">Nothing in this chair.</h1>
          <p className="kh-lede">The page you asked for isn’t on this site.</p>
          <div className="kh-row">
            <Link to={PATHS.home} className="kh-btn kh-btn--black">
              Back to the home page
            </Link>
          </div>
        </div>
      </header>
    </Layout>
  );
}

export default function Kesha() {
  return (
    <ConceptShell concept={concept}>
      <Routes>
        <Route index element={page(<Home />)} />
        <Route path="services" element={page(<Services />)} />
        <Route path="team" element={page(<Team />)} />
        <Route path="book" element={page(<Book />)} />
        <Route path="my-booking" element={page(<Bookings />)} />
        <Route path="reviews" element={page(<Reviews />)} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </ConceptShell>
  );
}
