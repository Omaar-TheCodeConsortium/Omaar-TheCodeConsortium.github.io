# Main-site fact-check

Done 16 December 2026, because Google's October 2026 guidance asks for every AI-written claim, title, description and alt text to be checked by a person. Claude did the first pass; a founder has to settle the open questions below.

## Open: only a founder can confirm

| # | The site says | Why it is open |
|---|---|---|
| 1 | Spear OS is "Built", with all 19 modules marked built | spear-os.com says "actively being built" and lists 20 modules |
| 2 | Spear OS is "going live with its first customer" | Settled 16 December 2026: the customer is real but not live yet, so it is not shown or named. Give a date when there is one |
| 3 | Spear OS hosting, updates and support are included in the subscription | spear-os.com shows prices but does not say this |
| 4 | Spear Tea OS: "first shop lined up" | Still true, or is the shop using it now? |
| 5 | BakeryOS and Bespoke Salon are "ready to deploy" | The demos on this site run on sample data with no server behind them. Is there a full version? |
| 6 | TCC OS modules | Each one needs a status: built, in progress or planned |
| 7 | The founders' roles and bios | Each founder should read their own |
| 8 | Privacy Policy, section 5: cookies and "demographic analytics" | No analytics were found in the site's code. The policy also leaves out the services that are used: Cloudflare (form and bot check), Resend (email) and Google Fonts |
| 9 | Terms, section 2: "an elite digital engineering studio offering bespoke software architecture" | The rest of the site says we build our own products |
| 10 | Privacy and Terms give a Gmail address | Everywhere else gives contact@thecodeconsortium.com |
| 11 | Automatic replies promise an answer within two working days (contact) and three (brief) | Is that what happens? |

Still blank in `src/company.js`: legal name, registration number, year founded, city, LinkedIn page, founder note, TCC OS pricing and all milestone dates.

## Corrected

- **Demo pages (BakeryOS, Bespoke Salon, TCC OS early build):** removed three named clients, performance figures ("dropped by 45%", "zero ledger failures"), technology lists and security claims with nothing behind them. They now describe what the screens show and say the data is sample data. The founders confirmed on 16 December 2026 that none of those clients were real. The TCC OS page has since been replaced by the real product running on sample data. Support campaigns named after Amazon, Google, Apple and Microsoft were renamed.
- **Home:** products no longer claim "its own customers" or "its own site", which is not yet true of all three. "Support line" is now "support". Kesha's "live bookings" is now "a booking demo".
- **Spear OS:** "so no room is sold twice" is now "to prevent double bookings".
- **Concept library:** the description said five companies and now says six. The 44-pixel touch target claim was dropped, because some links are smaller.
- **Alt text:** demo screenshots now say what is in the picture.

## Checked and correct

- Spear Tea OS features, languages, offline use and one-time licence, against its own site (not by testing the app).
- Spear OS channels and three packages, against spear-os.com.
- Every page has one H1, headings in order, alt text on every image and structured data (89 built pages).
- The product sites and GitHub links open. LinkedIn blocks automated checks, so those three links need a click.
