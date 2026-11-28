// Page list for Kesara. Plain data, read by the registry, the SEO layer and the pre-render script.
import { TEAM } from './data.js';

export const BASE = '/concepts/kesara/';

export const COMPANY = {
  name: 'Kesara',
  full: 'Kesara Barbers & Hair Studio',
  legalName: 'Kesara Hair House (Private) Limited',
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
  studio: `${BASE}studio/`,
  reviews: `${BASE}reviews/`,
};
export const stylistPath = (id) => `${BASE}team/${id}/`;
export const bookPath = ({ service, stylist } = {}) => {
  const query = new URLSearchParams();
  if (service) query.set('service', service);
  if (stylist) query.set('with', stylist);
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
    title: 'Barbers and hair studio in Colombo 07, booked to the minute',
    description:
      'Kesara is a barbershop and unisex hair studio on Horton Place, Colombo 07: fades, shaves, colour, curls and bridal hair. See which chairs are free right now and book a slot in under a minute.',
    jsonLd: [BUSINESS],
  },
  {
    key: 'services',
    path: PATHS.services,
    nav: 'Services',
    title: 'Services and prices: cuts, shaves, colour, braids and bridal',
    description:
      'The full Kesara menu with prices in rupees and how long each takes: a gents’ cut from Rs 2,000, skin fades, hot-towel shaves, balayage, keratin, braids and bridal trials.',
  },
  {
    key: 'team',
    path: PATHS.team,
    nav: 'Team',
    title: 'The team: six barbers and stylists, and when each is next free',
    description:
      'Meet the six people behind Kesara’s chairs, from Shehan, who founded it in 2019, to Ravindu, who charges junior prices. Each one’s specialties, reviews and next free time.',
  },
  ...TEAM.map((person) => ({
    key: `stylist:${person.id}`,
    path: stylistPath(person.id),
    nav: null,
    title: `${person.name}, ${person.role.toLowerCase()}`,
    description: `${person.bio} See ${person.first}’s free times this week and book with them directly.`,
  })),
  {
    key: 'book',
    path: PATHS.book,
    nav: 'Book',
    title: 'Book a chair: pick a service, a person and a free time',
    description:
      'Choose what you want done and who you want, then pick from the times that are actually free. Booked times are blocked out, and you get a confirmation on WhatsApp.',
  },
  {
    key: 'bookings',
    path: PATHS.bookings,
    nav: 'My booking',
    title: 'Your bookings: look up, move or cancel an appointment',
    description: 'Enter your phone number or booking reference to see your appointments, move one to another time, cancel it, or rate a visit.',
  },
  {
    key: 'studio',
    path: PATHS.studio,
    nav: 'Studio',
    title: 'The studio and the kit: chairs, tools and how they’re cleaned',
    description:
      'Six chairs on Horton Place, a private room for ladies who cover, step-free entry, and the tools we use: clippers disinfected between clients, shears sharpened every six weeks, single-use blades.',
  },
  {
    key: 'reviews',
    path: PATHS.reviews,
    nav: 'Reviews',
    title: 'Reviews, including the bad ones, with our replies',
    description:
      'What customers say about each Kesara barber and stylist, including the complaints and what we changed afterwards. Rated 4.8 from 1,212 reviews left after appointments.',
  },
];

export const pageByKey = (key) => PAGES.find((page) => page.key === key);
