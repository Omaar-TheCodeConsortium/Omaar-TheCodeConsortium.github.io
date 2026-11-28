// Kesara's team, menu, kit and reviews. Plain data; the diary in ./diary.js and every page read from here.
// Prices are in Sri Lankan rupees for a stylist's level; senior people charge more, the junior barber less.

export const LEVELS = {
  junior: { label: 'Barber', factor: 0.85 },
  stylist: { label: 'Stylist', factor: 1 },
  senior: { label: 'Senior', factor: 1.2 },
  founder: { label: 'Founder', factor: 1.4 },
};

// `off` is the weekday they don't work (0 = Sunday). `lunch` is when their 45-minute break starts, in minutes from midnight.
export const TEAM = [
  {
    id: 'shehan',
    name: 'Shehan Gunawardena',
    first: 'Shehan',
    role: 'Founder and master barber',
    level: 'founder',
    off: 1,
    lunch: 13 * 60 + 30,
    since: 2019,
    years: 16,
    specialties: ['Skin fades', 'Tapers', 'Scissor cuts', 'Grey blending'],
    bio: 'Shehan cut hair in Dubai for nine years before opening Kesara with two chairs in 2019. He still takes the first appointment of the day, and he still checks every fade in the back mirror before you see it.',
    quote: 'A fade should still look right in week three, not just on the day.',
  },
  {
    id: 'tharushi',
    name: 'Tharushi Perera',
    first: 'Tharushi',
    role: 'Colour director',
    level: 'senior',
    off: 2,
    lunch: 13 * 60,
    since: 2020,
    years: 11,
    specialties: ['Balayage', 'Colour correction', 'Grey coverage', 'Gloss and toner'],
    bio: 'Tharushi trained in Singapore and runs every colour appointment at Kesara. She does a strand test on anyone new to her chair and tells you plainly when a colour won’t hold in Colombo’s sun.',
    quote: 'I’d rather talk you out of a colour than have you back in four weeks to fix it.',
  },
  {
    id: 'imran',
    name: 'Imran Farook',
    first: 'Imran',
    role: 'Senior barber',
    level: 'senior',
    off: 3,
    lunch: 14 * 60,
    since: 2019,
    years: 12,
    specialties: ['Beards', 'Hot-towel shaves', 'Line-ups', 'Skin fades'],
    bio: 'Imran was Kesara’s first hire. His hot-towel shave takes 45 minutes and people book it before weddings, interviews and, once, a court date.',
    quote: 'Most beards need less taken off than people think. They need a shape.',
  },
  {
    id: 'kavitha',
    name: 'Kavitha Sivakumar',
    first: 'Kavitha',
    role: 'Stylist, curls and texture',
    level: 'stylist',
    off: 4,
    lunch: 12 * 60 + 30,
    since: 2022,
    years: 8,
    specialties: ['Curly cuts', 'Braids', 'Ladies’ cuts', 'Scalp care'],
    bio: 'Kavitha cuts curls dry, one at a time, so she can see where each one sits. She came to Kesara from a Jaffna salon her aunt still runs, and she does the braids people travel from Kandy for.',
    quote: 'Curly hair isn’t difficult. It just gets cut like straight hair too often.',
  },
  {
    id: 'nadeeka',
    name: 'Nadeeka Senanayake',
    first: 'Nadeeka',
    role: 'Bridal and occasion stylist',
    level: 'senior',
    off: 1,
    lunch: 13 * 60 + 15,
    since: 2021,
    years: 14,
    specialties: ['Bridal hair', 'Occasion styling', 'Saree draping', 'Keratin'],
    bio: 'Nadeeka has dressed more than 600 brides, Kandyan, Indian and Western. She does a full trial for every one of them, with the jewellery and flowers they’ll wear on the day.',
    quote: 'The trial is where the nerves go. On the day, there should be no surprises.',
  },
  {
    id: 'ravindu',
    name: 'Ravindu Jayasinghe',
    first: 'Ravindu',
    role: 'Barber',
    level: 'junior',
    off: 0,
    lunch: 12 * 60 + 45,
    since: 2024,
    years: 3,
    specialties: ['Gents’ cuts', 'Children’s cuts', 'Beard trims', 'Line-ups'],
    bio: 'Ravindu trained under Shehan for a year before taking his own chair. He’s patient with children, quick with a classic cut, and charges junior prices while he builds his book.',
    quote: 'Kids sit still if you tell them what you’re doing next.',
  },
];

export const GROUPS = [
  { id: 'cuts', name: 'Cuts', line: 'Every cut starts with a wash and five minutes of talking about what you want.' },
  { id: 'beard', name: 'Beard and shave', line: 'Single-use blades, opened in front of you. Towels at 60°C.' },
  { id: 'colour', name: 'Colour', line: 'A strand test 48 hours before, free, for anyone new to colour with us.' },
  { id: 'care', name: 'Treatments and texture', line: 'For Colombo’s humidity, which sits around 80% most of the year.' },
  { id: 'occasion', name: 'Weddings and occasions', line: 'Bridal work starts with a call. The trial is booked here, the day itself on the phone.' },
];

// minutes: how long the chair is taken. price: the price with a stylist; see LEVELS. from: the price can rise with length or thickness.
export const SERVICES = [
  { id: 'gents-cut', group: 'cuts', name: 'Gents’ cut', minutes: 45, price: 2400, who: ['shehan', 'imran', 'ravindu'], line: 'Clipper and scissor, washed, cut, styled.' },
  { id: 'skin-fade', group: 'cuts', name: 'Skin fade', minutes: 60, price: 2800, who: ['shehan', 'imran', 'ravindu'], line: 'Down to the skin, blended through six lengths.' },
  { id: 'scissor-cut', group: 'cuts', name: 'Scissor cut', minutes: 60, price: 3000, who: ['shehan', 'imran'], line: 'No clippers. For longer hair that needs weight taken out.' },
  { id: 'kids-cut', group: 'cuts', name: 'Child’s cut, under 12', minutes: 30, price: 1600, who: ['ravindu', 'imran', 'kavitha'], line: 'A booster seat, a cartoon on the mirror if it helps.' },
  { id: 'ladies-cut', group: 'cuts', name: 'Ladies’ cut and blow-dry', minutes: 75, price: 4200, who: ['kavitha', 'tharushi', 'nadeeka'], line: 'Wash, cut and a finished blow-dry.' },
  { id: 'curly-cut', group: 'cuts', name: 'Curly cut', minutes: 90, price: 5200, who: ['kavitha'], line: 'Cut dry, curl by curl, then washed and defined.' },
  { id: 'blow-dry', group: 'cuts', name: 'Wash and blow-dry', minutes: 45, price: 2600, who: ['kavitha', 'nadeeka', 'tharushi'], line: 'Smooth, bouncy or straight, for a dinner or a day.' },

  { id: 'beard-trim', group: 'beard', name: 'Beard trim and shape', minutes: 30, price: 1400, who: ['shehan', 'imran', 'ravindu'], line: 'Shaped to your jaw, edged with a razor.' },
  { id: 'hot-towel', group: 'beard', name: 'Hot-towel shave', minutes: 45, price: 2200, who: ['imran', 'shehan'], line: 'Three towels, pre-shave oil, two passes with a straight razor.' },
  { id: 'cut-beard', group: 'beard', name: 'Cut and beard', minutes: 75, price: 3400, who: ['shehan', 'imran', 'ravindu'], line: 'A gents’ cut and a beard trim in one sitting.' },
  { id: 'line-up', group: 'beard', name: 'Line-up', minutes: 15, price: 800, who: ['imran', 'ravindu', 'shehan'], line: 'Hairline and edges, between cuts.' },

  { id: 'root-colour', group: 'colour', name: 'Root colour', minutes: 90, price: 7800, who: ['tharushi', 'kavitha'], line: 'Regrowth only, matched to the colour you have.' },
  { id: 'full-colour', group: 'colour', name: 'Full colour', minutes: 120, price: 12500, from: true, who: ['tharushi'], line: 'Root to tip, one shade. Priced on length.' },
  { id: 'balayage', group: 'colour', name: 'Balayage', minutes: 210, price: 26000, from: true, who: ['tharushi'], line: 'Painted by hand, toned, cut and finished.' },
  { id: 'grey-blend', group: 'colour', name: 'Grey blending for men', minutes: 45, price: 4500, who: ['tharushi', 'shehan'], line: 'Softens grey by about half, so it grows out without a line.' },
  { id: 'toner', group: 'colour', name: 'Gloss and toner', minutes: 45, price: 4800, who: ['tharushi', 'kavitha'], line: 'Takes out brass and puts back shine.' },

  { id: 'keratin', group: 'care', name: 'Keratin smoothing', minutes: 180, price: 22000, from: true, who: ['nadeeka', 'kavitha'], line: 'Frizz down for about four months, formaldehyde-free.' },
  { id: 'braids', group: 'care', name: 'Braids', minutes: 150, price: 9500, from: true, who: ['kavitha'], line: 'Box braids, cornrows or knotless. Hair included up to waist length.' },
  { id: 'head-massage', group: 'care', name: 'Head massage with warm coconut oil', minutes: 30, price: 1800, who: ['imran', 'kavitha', 'nadeeka', 'ravindu'], line: 'Thirty minutes. Most people fall asleep.' },
  { id: 'scalp', group: 'care', name: 'Scalp treatment', minutes: 45, price: 3800, who: ['kavitha', 'nadeeka'], line: 'For dandruff, dryness or thinning, with a scalp check first.' },

  { id: 'bridal-trial', group: 'occasion', name: 'Bridal trial', minutes: 120, price: 14500, who: ['nadeeka'], line: 'The full look, with your jewellery and flowers. Taken off the wedding-day price.' },
  { id: 'occasion-hair', group: 'occasion', name: 'Occasion hair', minutes: 75, price: 6500, who: ['nadeeka', 'kavitha'], line: 'Updos and waves for weddings, homecomings and parties.' },
  { id: 'saree-draping', group: 'occasion', name: 'Saree draping', minutes: 45, price: 3500, who: ['nadeeka'], line: 'Kandyan, Indian or modern drape, pinned to last the night.' },
];

export const serviceById = (id) => SERVICES.find((service) => service.id === id);
export const stylistById = (id) => TEAM.find((person) => person.id === id);

const round100 = (n) => Math.round(n / 100) * 100;
export const priceFor = (service, stylist) => round100(service.price * LEVELS[stylist.level].factor);
export function priceRange(service) {
  const prices = service.who.map((id) => priceFor(service, stylistById(id)));
  return [Math.min(...prices), Math.max(...prices)];
}

export const formatPrice = (n) => `Rs ${n.toLocaleString('en-US')}`;
export function formatRange(service) {
  const [low, high] = priceRange(service);
  const text = low === high ? formatPrice(low) : `${formatPrice(low)} to ${high.toLocaleString('en-US')}`;
  return service.from ? `from ${text}` : text;
}
export const formatMinutes = (minutes) => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} min`;
  return m ? `${h} hr ${m} min` : `${h} hr`;
};

// The people who do every one of the chosen services.
export const whoDoesAll = (serviceIds) => TEAM.filter((person) => serviceIds.every((id) => serviceById(id).who.includes(person.id)));

// The kit, drawn in code in ./Kit.jsx.
export const KIT = [
  { id: 'clipper', name: 'Cordless clippers', line: 'Two sets for every barber, so one is being disinfected while the other works.' },
  { id: 'shears', name: 'Japanese steel shears', line: 'Sharpened every six weeks. Dull shears fold hair instead of cutting it, and it frizzes within a week.' },
  { id: 'razor', name: 'Straight razor', line: 'A new blade for every shave and line-up, opened in front of you.' },
  { id: 'comb', name: 'Wide-tooth comb', line: 'For curls, which we cut dry and never comb straight.' },
  { id: 'towel', name: 'Hot towels', line: 'Kept at 60°C in a cabinet for shaves, washed at 90°C after every use.' },
  { id: 'dryer', name: 'Low-heat dryers', line: 'Run cool on coloured hair, so the colour doesn’t fade early.' },
  { id: 'chair', name: 'Hydraulic chairs', line: 'They lower to 48 cm, for children and for transferring from a wheelchair.' },
];

// How a skin fade is built, from the skin up. Lengths in millimetres.
export const FADE = [
  { guard: '0', mm: 0.5, label: 'No guard' },
  { guard: '½', mm: 1.5, label: 'Half' },
  { guard: '1', mm: 3, label: 'One' },
  { guard: '2', mm: 6, label: 'Two' },
  { guard: '3', mm: 10, label: 'Three' },
  { guard: '4', mm: 13, label: 'Four' },
];

// Reviews, newest first. `ago` is days before today. Invented, like everything here.
export const REVIEWS = [
  { id: 'r1', name: 'Dinuka R.', rating: 5, ago: 2, stylist: 'shehan', service: 'skin-fade', text: 'Best fade I’ve had in Colombo, and I’ve tried most of them. Booked a 4:30 on my phone at lunch and was out by 5:25.' },
  { id: 'r2', name: 'Sachini W.', rating: 5, ago: 4, stylist: 'tharushi', service: 'balayage', text: 'Tharushi talked me out of going as light as I wanted and she was right. Three months on it still looks good and my hair isn’t fried.' },
  { id: 'r3', name: 'Mohamed Rizwan', rating: 3, ago: 6, stylist: 'imran', service: 'hot-towel', text: 'The shave itself was excellent. But I waited 20 minutes past my slot with nobody telling me why.', reply: 'You’re right, and I’m sorry. A bridal party ran over in the next chair. We should have sent you a WhatsApp before you left home, and we do now when we’re running more than ten minutes late. Your next shave is on us. Shehan' },
  { id: 'r4', name: 'Anjali P.', rating: 5, ago: 9, stylist: 'kavitha', service: 'curly-cut', text: 'First person who has ever cut my curls dry. I almost cried. Booking again in eight weeks.' },
  { id: 'r5', name: 'Kasun D.', rating: 4, ago: 12, stylist: 'ravindu', service: 'kids-cut', text: 'My son usually screams at barbers. Ravindu explained every step to him and he sat through it. Only four stars because parking on Horton Place at 5 pm is a nightmare.', reply: 'Thank you, Kasun. Two spaces in front are kept for appointments; WhatsApp us when you’re five minutes away and we’ll hold one. Ravindu says hi to your son.' },
  { id: 'r6', name: 'Fathima N.', rating: 5, ago: 15, stylist: 'nadeeka', service: 'bridal-trial', text: 'Did my trial with Nadeeka and then the wedding. She remembered every detail from the trial and had my jasmine pinned before the photographer arrived. Calm in a very chaotic morning.' },
  { id: 'r7', name: 'Ruwan J.', rating: 2, ago: 19, stylist: 'ravindu', service: 'gents-cut', text: 'Asked for a little off the top, got quite a lot off. It grew back, but I wasn’t happy that week.', reply: 'Ruwan, I’m sorry it wasn’t what you asked for. Ravindu now shows a length on the comb before the first cut, so it’s agreed before anything comes off. Please come back for a free tidy-up with Shehan.' },
  { id: 'r8', name: 'Priyanka S.', rating: 5, ago: 23, stylist: 'tharushi', service: 'root-colour', text: 'In and out in an hour and a half, exact match. The reminder the night before saved me, I had completely forgotten.' },
  { id: 'r9', name: 'Thilina K.', rating: 5, ago: 27, stylist: 'imran', service: 'cut-beard', text: 'Imran is a magician with beards. Mine was patchy and he made it look intentional.' },
  { id: 'r10', name: 'Hiruni M.', rating: 4, ago: 31, stylist: 'kavitha', service: 'braids', text: 'Knotless braids, beautifully neat, lasted six weeks. It took a bit longer than the 2½ hours on the booking, so leave room in your day.', reply: 'Thanks Hiruni. Waist-length knotless braids do run longer. Kavitha now messages everyone who books braids to ask the length, and adds the time to the booking.' },
  { id: 'r11', name: 'Arjun T.', rating: 5, ago: 36, stylist: 'shehan', service: 'grey-blend', text: 'Didn’t want to look like I dyed my hair. Nobody at work noticed, they just said I looked rested.' },
  { id: 'r12', name: 'Shalini F.', rating: 5, ago: 40, stylist: 'nadeeka', service: 'saree-draping', text: 'Draped my saree for my sister’s homecoming. Didn’t move all night, and I danced a lot.' },
  { id: 'r13', name: 'Chamara B.', rating: 4, ago: 47, stylist: 'shehan', service: 'scissor-cut', text: 'Great cut. Expensive compared to my old barber, but I don’t have to go back every three weeks now.' },
  { id: 'r14', name: 'Zainab H.', rating: 5, ago: 52, stylist: 'kavitha', service: 'ladies-cut', text: 'They have a private room upstairs for ladies who cover. Small thing, but it’s why I come here.' },
  { id: 'r15', name: 'Nimal Fonseka', rating: 5, ago: 60, stylist: 'imran', service: 'hot-towel', text: 'I am 71 and have had a shave every Saturday for fifty years. This is the best one in Colombo.' },
  { id: 'r16', name: 'Gayan L.', rating: 3, ago: 66, stylist: 'tharushi', service: 'toner', text: 'Toner was nice but faded faster than I expected, about three weeks.', reply: 'Gayan, toner fades faster in chlorinated water, so if you swim it’ll go sooner. Come in and we’ll redo it with a longer-lasting gloss at no charge.' },
];

// Totals shown beside the reviews on this page: all reviews ever left through the booking system.
export const REVIEW_TOTALS = { count: 1212, average: 4.8, onTime: 94 };

export const initialsOf = (name) =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('');
