// Facts about the company, its people and its products, kept in one place.
//
// A value left as null is left off the page, along with its label or section, and appears by
// itself once it is filled in. Everything left out is listed in docs/after-launch.md, and each
// build says how many items are still open there, so that nothing is forgotten.

export const COMPANY = {
  name: 'The Code Consortium',
  legalName: null, // as registered; registration is planned for January 2027
  registration: null, // company registration number
  founded: 'July 2026',
  foundedIso: '2026-07',
  city: 'Kandy',
  country: 'Sri Lanka',
  email: 'contact@thecodeconsortium.com',
  github: 'https://github.com/The-Code-Consortium',
  linkedin: 'https://www.linkedin.com/company/the-code-consortium',
};

// Each founder needs a public profile link: programmes check the team against outside sources.
// photo is a path under public/, 600 × 800. null shows a silhouette until there is a real photograph:
// AI-generated portraits must not go back on the site (see docs/after-launch.md).
export const FOUNDERS = [
  {
    name: 'Bhagya Ekanayake',
    role: 'Co-founder and Chief Executive Officer',
    github: 'https://github.com/poornabhagya',
    linkedin: 'https://www.linkedin.com/in/bhagyaekanayake/',
    photo: null,
    bio: 'Bhagya leads company vision and technical direction at The Code Consortium and oversees its product development and cloud architecture. His background is in full-stack software engineering and cloud systems.',
  },
  {
    name: 'Omaar Fazey',
    role: 'Co-founder and Chief Operating Officer',
    github: 'https://github.com/Omaar-TheCodeConsortium',
    linkedin: 'https://www.linkedin.com/in/omaar-fazey-b7504726a',
    photo: null,
    bio: 'Omaar leads operations and sales at The Code Consortium and oversees its backend development. His background is in sales and business intelligence.',
  },
  {
    name: 'Manuka Yashan',
    role: 'Co-founder and Chief Financial Officer',
    github: 'https://github.com/ManukaYashan',
    linkedin: 'https://www.linkedin.com/in/manukayashan/',
    photo: null,
    bio: 'Manuka oversees financial planning and business strategy at The Code Consortium while contributing to frontend development and product design. His background is in frontend engineering, UI/UX design, and modern web technologies.',
  },
];

// Why we are building Spear, in the founders' own words. Three to five sentences.
export const FOUNDER_NOTE = null;

// A module's status is 'built', 'building' or 'planned'. Without one, the page shows none.
export const PRODUCTS = [
  {
    slug: 'spear-os',
    name: 'Spear OS',
    industry: 'Hospitality',
    tags: ['Hotels and restaurants', '19 modules', 'Till works offline', 'Subscription'],
    path: '/products/spear-os/',
    site: 'https://spear-os.com/',
    siteLabel: 'spear-os.com',
    stage: 'In development',
    stageNote: 'Launch planned for February 2027',
    live: false,
    line: 'One system for running a hotel and its restaurant.',
    summary:
      'Spear OS runs the rooms, the restaurant, the kitchen, the guests and the staff of a hotel in one system. Bookings from every channel land on one calendar, dinner is charged straight to the room, and a stay and everything charged to it end up on one bill.',
    audience: 'Boutique hotels, B&Bs, hostels and resorts, and the restaurants, cafés and bars inside them or on their own.',
    pricing: 'A monthly subscription per property, in three packages: Restaurant, Hotel, or both in one.',
    modules: [
      { group: 'Hotel', name: 'Hotel PMS', detail: 'Rooms, reservations and the guest folio in one record.' },
      { group: 'Hotel', name: 'Booking engine', detail: 'Commission-free bookings on the hotel’s own website.' },
      { group: 'Hotel', name: 'Channel manager', detail: 'Booking.com, Expedia, Agoda and Airbnb kept in step, to prevent double bookings.' },
      { group: 'Hotel', name: 'Revenue management', detail: 'Rates that follow occupancy and demand, sent to every channel at once.' },
      { group: 'Hotel', name: 'Sales and banqueting', detail: 'Event orders that block rooms, hold spaces and order the food.' },
      { group: 'Restaurant', name: 'Offline POS', detail: 'A desktop till that keeps trading when the internet drops.' },
      { group: 'Restaurant', name: 'QR and tablet ordering', detail: 'Guests order from the table, waiters from a tablet.' },
      { group: 'Restaurant', name: 'Menus and recipes', detail: 'Every dish costed to the gram.' },
      { group: 'Restaurant', name: 'Kitchen display', detail: 'Tickets on any screen, coloured by how long they have waited.' },
      { group: 'Restaurant', name: 'Kitchen inventory', detail: 'Stock deducted with every sale.' },
      { group: 'Restaurant', name: 'Reservations and floor plan', detail: 'Tables booked from the plan the restaurant draws; seating a party opens its bill.' },
      { group: 'Restaurant', name: 'Buffet management', detail: 'Prep planned by headcount, refills by line.' },
      { group: 'Guests', name: 'Desk check-in', detail: 'ID checked at the desk, then the stay handed to the guest’s phone.' },
      { group: 'Guests', name: 'Guest messaging', detail: 'WhatsApp, SMS and email in one inbox.' },
      { group: 'Guests', name: 'Guest profiles', detail: 'Preferences and spend across stays and meals.' },
      { group: 'Guests', name: 'Smart locks', detail: 'Room keys in Apple and Google Wallet that follow the stay dates.' },
      { group: 'Property and staff', name: 'Housekeeping and supplies', detail: 'Cleaning jobs and amenities, room by room.' },
      { group: 'Property and staff', name: 'Staff and timeclock', detail: 'Rotas, and clock-ins verified on site.' },
      { group: 'Property and staff', name: 'Hotel website', detail: 'The hotel’s own site, booking rooms and tables straight from Spear.' },
    ],
    milestones: [
      { what: 'Launch', when: 'Planned for February 2027' },
      { what: 'First customer live', when: null },
    ],
    // How modules hand work to each other, shown beside the module list.
    connections: [
      { from: 'Channel manager', to: 'Hotel PMS', line: 'Booking.com, Expedia and Airbnb bookings land on one room calendar.' },
      { from: 'Offline POS', to: 'Hotel PMS', line: 'A dinner charged to a room is on the guest’s bill before they leave the table.' },
      { from: 'Hotel website', to: 'Reservations and floor plan', line: 'Guests book their own table on the floor plan the restaurant drew.' },
      { from: 'Hotel PMS', to: 'Housekeeping and supplies', line: 'Checking a guest out sends the room to be cleaned.' },
    ],
    preview: 'spear', // shown as the animated preview in src/components/SpearPreview.jsx
    shots: [],
  },
  {
    slug: 'tea-os',
    name: 'Spear Tea OS',
    industry: 'Hospitality',
    tags: ['Any phone', 'Sinhala, Tamil, English', 'No monthly fee'],
    path: '/products/tea-os/',
    site: 'https://teashopos.spear-os.com/',
    siteLabel: 'teashopos.spear-os.com',
    app: 'https://teashopos.spear-os.com/app/',
    stage: 'Released',
    stageNote: 'Available now',
    live: true,
    line: 'A running tab for every customer, on the shop’s own phone.',
    summary:
      'In a tea shop people order all evening and pay when they leave. Spear Tea OS keeps a tab for each of them: open it with a name, tap what they order, close it when they pay.',
    audience: 'Tea shops, cafés and places where customers pay at the end.',
    pricing: 'A licence activated on the shop’s phone. No monthly fee.',
    modules: [
      { name: 'Tabs', detail: 'One per customer, with a colour or table number when names clash.', status: 'built' },
      { name: 'Works offline', detail: 'Install it once and it runs with no internet at all.', status: 'built' },
      { name: 'Three languages', detail: 'Sinhala, Tamil and English.', status: 'built' },
      { name: 'Owner PIN and log', detail: 'Discounts, cancellations and removed items need the owner’s PIN, and every change is logged.', status: 'built' },
      { name: 'Nightly reports', detail: 'Takings, best sellers, cash against transfer. Sales after midnight count to the night they started.', status: 'built' },
      { name: 'Backups', detail: 'Export to Excel, or save a full backup to Google Drive or WhatsApp.', status: 'built' },
    ],
    milestones: [
      { what: 'Released', when: null },
      { what: 'First shop using it', when: null },
    ],
    shots: [
      { src: '/products/tea-os-home.webp', alt: 'Spear Tea OS: the open tabs, with tonight’s takings at the top', width: 434, height: 940, bar: '#f5f2ea', foot: '#ffffff' },
      { src: '/products/tea-os-tab.webp', alt: 'Spear Tea OS: one customer’s tab, with the menu as a grid of buttons', width: 363, height: 801, bar: '#fefefe', foot: '#f5f2ea' },
      { src: '/products/tea-os-close.webp', alt: 'Spear Tea OS: closing a tab of Rs 1,950, paid in cash', width: 426, height: 918, bar: '#9a9a9c', foot: '#ffffff' },
    ],
  },
  {
    slug: 'tccos',
    name: 'TCC OS',
    industry: 'Workforce',
    tags: ['BPOs', 'Rosters and payroll', 'Staff transport'],
    path: '/products/tccos/',
    site: null,
    stage: 'Built',
    stageNote: 'Ask us about using it',
    live: false,
    line: 'The people system for companies that run around the clock.',
    summary:
      'TCC OS runs the staff side of a BPO or any large shift-based business: who works where and when, leave and attendance, payroll, hiring, the IT help desk, and the vans that bring people in for the night shift.',
    audience: 'BPOs, contact centres and other large companies that work in shifts.',
    pricing: null, // the page says to ask us
    modules: [
      { name: 'People records', detail: 'Every employee, their documents and job history, with a warning when something is missing.', status: 'built' },
      { name: 'Rosters', detail: 'The master rota: who works when, for every team and client.', status: 'built' },
      { name: 'Shift library and holidays', detail: 'Reusable shifts set in each client’s own time zone, and the public holiday calendar.', status: 'built' },
      { name: 'Leave and attendance', detail: 'Applications, approvals and biometric clock-ins.', status: 'built' },
      { name: 'Payroll', detail: 'Salaries, income tax, EPF and ETF, and statutory holidays.', status: 'built' },
      { name: 'Finance reports', detail: 'EPF and ETF files, income tax and what each client’s team costs, taken from the payslips.', status: 'built' },
      { name: 'Staff self-service', detail: 'Staff ask for leave, open their payslips, request an advance, book a lift and raise IT tickets.', status: 'built' },
      { name: 'Staff transport', detail: 'Routes and manifests for the vans that bring shifts in, with a screen for the driver’s phone.', status: 'built' },
      { name: 'Organisation chart', detail: 'Restructure teams by dragging the lines between people.', status: 'built' },
      { name: 'Recruitment', detail: 'Applicants from first CV to job offer, with a lobby tablet where they fill in their own details.', status: 'built' },
      { name: 'CV reader', detail: 'AI reads a CV and fills in the applicant’s details, skills and work history.', status: 'built' },
      { name: 'IT help desk', detail: 'Staff raise tickets, IT assigns and answers them, and response times are reported.', status: 'built' },
      { name: 'Equipment and stock', detail: 'Laptops, headsets and supplies: who holds what, repairs, stock checks and what it is all worth.', status: 'built' },
      { name: 'Purchasing', detail: 'Supplier quotes side by side, purchase orders, and checking deliveries in.', status: 'built' },
      { name: 'Performance and trends', detail: 'Daily results checked by the team leader, up to four measures on one chart, and a leaderboard for the office screen.', status: 'built' },
      { name: 'Ask your data', detail: 'Managers ask about performance in plain English, and AI answers with a table.', status: 'built' },
      { name: 'Staff loans', detail: 'Loans and advances, paid back out of each month’s salary.', status: 'built' },
      { name: 'Disciplinary records', detail: 'Verbal and written warnings, kept on the employee’s own file.', status: 'built' },
      { name: 'Leavers', detail: 'Notice dates, returned equipment, the service letter and closing the account.', status: 'built' },
      { name: 'Staff card studio', detail: 'Design the staff card once, then print everyone’s from their records.', status: 'built' },
      { name: 'Letters and client CVs', detail: 'Offer and service letters, and staff profiles laid out to send to clients.', status: 'built' },
      { name: 'Roles and audit log', detail: 'Eight ready-made roles decide who sees what, and key changes are recorded.', status: 'built' },
      { name: 'Client accounts', detail: 'Each client, its departments and the people assigned to it.', status: 'built' },
    ],
    milestones: [
      { what: 'First customer live', when: null },
      { what: 'On sale', when: null },
    ],
    demo: '/products/tccos/demo/',
    preview: 'tccos',
    shots: [
      { src: '/wall/tccos-command-lg.webp', alt: 'TCC OS command centre: the overview screen of the workforce system', width: 1600, height: 790 },
      { src: '/wall/tccos-rota-lg.webp', alt: 'TCC OS master rota: a week of shifts for each employee', width: 1600, height: 785 },
    ],
  },
];

export const productBySlug = (slug) => PRODUCTS.find((product) => product.slug === slug);

// Experiments: demos built to test an idea.
export const LAB = [
  {
    path: '/project/bakery-os',
    name: 'BakeryOS',
    line: 'A counter till for a bakery: shifts, sales, promotions and stock.',
    image: '/wall/bakery-notifications-lg.webp',
    alt: 'BakeryOS cashier portal: shift notifications',
  },
  {
    path: '/project/bespoke-salon',
    name: 'Bespoke Salon',
    line: 'Bookings, client records, treatments and retail stock for a hair salon.',
    image: '/wall/salon-warehouse-lg.webp',
    alt: 'Bespoke Salon: the retail stock screen',
  },
];

// Pages that hold a working demo, with the name each should go by.
export const DEMO_PAGES = [
  ...LAB.map((item) => ({ path: item.path, name: item.name, line: item.line, kind: 'experiment' })),
  { path: '/products/tccos/demo', name: 'TCC OS', line: 'TCC OS, the people system for companies that work in shifts. Watch it read a CV, approve leave, plan the staff vans and open a payslip.', kind: 'live demo' },
];

// The order in which the company's story has happened. The section stays off the home page until
// every step has a date.
export const TIMELINE = [
  { what: 'The Code Consortium founded', when: COMPANY.founded },
  { what: 'Spear Tea OS released', when: null },
  { what: 'Spear OS goes live with its first customer', when: null },
  { what: 'TCC OS built', when: null },
  { what: 'Next', when: null, detail: null },
];
