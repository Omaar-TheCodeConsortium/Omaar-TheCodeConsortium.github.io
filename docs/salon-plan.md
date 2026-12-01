# Concept 7: Kesha, a hair studio in Colombo

Rebuilt from scratch on 29 November 2026 on `feature/concept-showcase`, after the first version (Kesara) was rejected as too stylised and too wordy. Photographs: `docs/kesha-shot-list.md`.

## Why this one is different

The first six concepts are exporters selling to buyers abroad. Kesha is a local hair studio for women and men, and most of its clients are women. The home page is what a client sees: what we do, that we're good, that prices are fair and that you never wait for your turn. The deeper pages (booking with the WhatsApp confirmation, My booking, reviews) are where a salon owner sees what we can build for them.

## The business (all invented)

- **Kesha Hair Studio**, Kesha Hair House (Private) Limited, 27 Horton Place, Colombo 07. Opened in 2019 by Tharushi Perera, founder and colour director. "Kes" is hair in Sinhala.
- **Six people:** Tharushi (founder, colour), Shehan (master barber), Imran (beards and shaves), Kavitha (curls and braids), Nadeeka (bridal), Ravindu (junior barber).
- **23 services in five groups**, priced in rupees by level: founder ×1.4, senior ×1.2, stylist ×1, junior ×0.85.
- **Hours:** Mon to Sat 9 am to 8 pm (Sat from 8:30), Sun 9 am to 6 pm. Closed on Poya days.

## Look

- **Colours:** white `#FAFAF8` page, black `#121212` type, vermilion `#D9361F` used big (the hero, Book buttons, the chosen time), grey `#E8E7E5` for taken times and the reviews band, apricot `#F4B183` for the team. Each section is one colour, so the page changes as you scroll; the fixed header takes the colour of the section under it.
- **Type:** Outfit, heavy for headlines.
- **Logo:** "kesha." in lowercase, the full stop in red (black on red). The round mark (a red circle with a "k" and a black dot) is used as the WhatsApp profile picture.
- **Words:** short and plain. No barber jargon, no walls of text.

## The one scroll moment

The hero is three full-screen scenes, each its own colour: red, then black, then apricot. Each has one person, cut out of the studio backdrop so they stand straight on the page (`scripts/kesha-cutouts.mjs`), and one line: "Come in." → "Change something." → "Leave sharp." While you scroll, the hero holds still and a curved cut with a thin white edge sweeps across the whole screen, words and buttons included, taking the page to the next scene; the incoming person and words drift in just behind it, and the header turns the colour of the scene. The first scene is complete on its own, so the page looks finished before anyone scrolls. (An earlier version started on a two-tone poster print inside a framed photo; it was dropped on 1 December because a half-revealed print looked broken at first sight.) Nothing else on the site animates on scroll. With reduced motion the first scene simply shows.

## Pages

| Page | What it does |
|---|---|
| Home | The hero; free half-hour times on the first day with some left (taken ones greyed out, a tap opens booking with that time held); four service photos with "from" prices; the team as portraits hung like gallery prints, each with their next free time; 4.8 from 1,212 reviews with three quotes; a short footer |
| Services | Every service with price range and time, grouped, each with a Book button |
| Our team | The six as framed prints with a museum-style label: role, what they're good at, a line in their words, next free time and day off, Book with them |
| Book | What, who, when (a row of days, then half-hour times, taken ones greyed out), your details. The confirmation shows a phone receiving the WhatsApp messages |
| My booking | Look up by phone or reference. Demo number **070 000 0000** is Sachini, a regular with one colour appointment coming up and three behind. Move, cancel, add to calendar, see the WhatsApp thread, rate a visit |
| Reviews | Spread of ratings, filters, reviews with owner replies, leave a review |

## How the booking works

Front end only, unchanged from the first build. Other clients' bookings come from a fixed seed per person per day, fuller near the day and at weekends, always starting from today in Colombo time. Bookings made on the site are kept in the browser and block their time like any other. The WhatsApp messages are a demo: nothing is sent.
