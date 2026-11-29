// Page list for Kesha. Plain data, read by the registry, the SEO layer and the pre-render script.

export const BASE = '/concepts/kesha/';

export const COMPANY = {
  name: 'Kesha',
  full: 'Kesha Hair Studio',
  legalName: 'Kesha Hair House (Private) Limited',
  registration: 'PV 00214587',
  street: '27 Horton Place',
  city: 'Colombo 07',
  country: 'Sri Lanka',
  phone: '011 000 0000',
  whatsapp: '077 000 0000',
  founded: 2019,
  chairs: 6,
};

export const PATHS = {
  home: BASE,
  services: `${BASE}services/`,
  team: `${BASE}team/`,
  book: `${BASE}book/`,
  bookings: `${BASE}my-booking/`,
  reviews: `${BASE}reviews/`,
};

export const bookPath = ({ service, stylist, date, start } = {}) => {
  const query = new URLSearchParams();
  if (service) query.set('service', service);
  if (stylist) query.set('with', stylist);
  if (date) query.set('date', date);
  if (start !== undefined && start !== null) query.set('at', String(start));
  const text = query.toString();
  return text ? `${PATHS.book}?${text}` : PATHS.book;
};

const BUSINESS = {
  '@type': 'HairSalon',
  name: COMPANY.full,
  address: { '@type': 'PostalAddress', streetAddress: COMPANY.street, addressLocality: 'Colombo', addressCountry: 'LK' },
};

export const PAGES = [
  {
    key: 'home',
    path: PATHS.home,
    nav: null,
    title: 'Hair, colour, beards and bridal in Colombo 07',
    description:
      'Kesha is a hair studio for women and men on Horton Place, Colombo 07: cuts, colour, curls, beards and bridal hair. See today’s free times and book in a minute, with no waiting for your turn.',
    jsonLd: [BUSINESS],
  },
  {
    key: 'services',
    path: PATHS.services,
    nav: 'Services',
    title: 'Services and prices',
    description: 'Every Kesha service with its price in rupees and how long it takes: cuts from Rs 1,400, colour, balayage, curls, braids, beards, shaves and bridal hair.',
  },
  {
    key: 'team',
    path: PATHS.team,
    nav: 'Our team',
    title: 'Our team of six, and when each is next free',
    description: 'Meet the six people at Kesha, led by founder and colour director Tharushi Perera. What each one loves doing, and their next free time.',
  },
  {
    key: 'book',
    path: PATHS.book,
    nav: 'Book',
    title: 'Book a time',
    description: 'Choose what you’d like, who you’d like and a time that’s actually free. Taken times are greyed out, and your confirmation comes on WhatsApp.',
  },
  {
    key: 'bookings',
    path: PATHS.bookings,
    nav: 'My booking',
    title: 'My booking: find, move or cancel an appointment',
    description: 'Enter your mobile number or booking reference to see your appointments, move one, cancel it, or tell us how your visit went.',
  },
  {
    key: 'reviews',
    path: PATHS.reviews,
    nav: 'Reviews',
    title: 'Reviews, with our replies',
    description: 'What clients say about Kesha, the complaints included, with our replies. Rated 4.8 from 1,212 reviews left after appointments.',
  },
];

export const pageByKey = (key) => PAGES.find((page) => page.key === key);
