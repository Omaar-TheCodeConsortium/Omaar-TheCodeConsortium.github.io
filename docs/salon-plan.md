# Concept 7: Kesara, a barbershop and hair studio in Colombo

Planned 28 November 2026 and built the same day on `feature/concept-showcase`, then restyled grey and modern after the first review. Photographs: `docs/kesara-shot-list.md`.

## Why this one is different

The first six concepts are exporters selling to buyers abroad. Kesara is a **local service business in Sri Lanka** selling time in a chair, so the site is built around three questions instead of a catalogue: are they good, can they do what I want, and when can I get in? Every page leads to booking.

## The business (all invented)

- **Kesara Barbers & Hair Studio**, Kesara Hair House (Private) Limited, 27 Horton Place, Colombo 07. Founded in 2019 by Shehan Gunawardena. "Kesara" is a lion's mane, which suits a hair studio and the lion on the flag. A web search found no Colombo salon of that name; the nearest is Salon KESS in Colombo 7.
- **Six people, six chairs:** Shehan (founder, fades), Tharushi (colour), Imran (beards and shaves), Kavitha (curls and braids), Nadeeka (bridal and saree draping), Ravindu (junior barber).
- **23 services in five groups**, priced in rupees by the stylist's level: founder ×1.4, senior ×1.2, stylist ×1, junior ×0.85.
- **Hours:** Mon to Sat 9 am to 8 pm (Sat from 8:30), Sun 9 am to 6 pm. Closed on Poya days: 23 Dec 2026 and 22 Jan 2027 are from the government calendar; other months use the astronomical full moon in Colombo.

## Look

Changed on 28 November after the first review, which found the dark version too moody and old-fashioned for a modern barbershop.

- Grey `#47484C` is the page, white is the type, barber red `#D42A1E` is the accent, and black `#0F0F10` is for highlights: the dock, the footer, the chairs-right-now panel, the tool roll and the chosen day. Contrast checked (white on grey 9.1:1).
- Geist throughout, in place of the Bodoni Moda serif.
- Photographs are bright and modern: white walls, polished concrete, black fixtures, daylight. Ten made in Google Flow.
- **The line:** a fine red line, like the line a razor leaves at a parting, drawn across the hero and reused as the "now" marker and the chosen time.

## What's on it

| Page | What it does |
|---|---|
| Home | Hero with the chairs right now (who's free, who's busy until when, the walk-in wait), the skin fade drawn in code that blends from six steps to one as you scroll, the menu, the team with each person's next free time, the kit on a tool roll that scrolls sideways, the WhatsApp demo, reviews |
| Services | Full menu with price ranges and a bar for time in the chair |
| Team, and a page per person | Specialties, quote, a week of their diary with booked time blocked out, their prices and reviews |
| Book | Service(s), then who, then a time from a board of everyone's day with booked time blocked out, then details. Only start times with room for the whole appointment are offered. The confirmation page shows the front-desk ticket stamped and a phone receiving the WhatsApp messages |
| My booking | Look up by phone number or reference. Demo number **070 000 0000** shows a regular with one visit coming up and three behind. Move a booking (the same board), cancel it, add it to a calendar, see the WhatsApp thread, rate a past visit |
| Studio | The house, facts people ask on the phone, the kit, how things are cleaned |
| Reviews | Spread of ratings, filters, uneven reviews with owner replies, leave a review |

## How the booking works

Front end only. Other customers' bookings are generated from a fixed seed per person per day, fuller near the day and on Fridays and Saturdays, so the diary looks lived-in and always starts from today in Colombo time. Bookings made on the site are kept in the browser and block their time like any other. The WhatsApp messages are a demo of what the salon's WhatsApp Business account would send: the confirmation, a reminder the evening before, and a feedback request after the visit. Nothing is sent.

## Still to do

1. Review the restyled site in the browser.
2. The photos are Flow's standard size (896 × 1200, the wide one 1376 × 768). If they look soft on large screens, download Flow's free 2K upscales of the same images.
