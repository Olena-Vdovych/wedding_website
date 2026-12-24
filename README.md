# Dennis & Olena Wedding Website

An invitation website for the wedding on **10 July 2027** at Surf en Beach, Katwijk aan Zee.
Available in four languages: Ukrainian, Dutch, German and English. It includes an animated envelope
intro, a day programme, a map, travel and accommodation tips, a countdown timer, a dress code
section, an FAQ, a photo-sharing QR code and an RSVP form.

**Stack:** React 18 · Vite 5 · Tailwind CSS 4 · lucide-react · qrcode.react · Cormorant Garamond (self-hosted via `@fontsource`)

---

## Quick start

Requires [Node.js](https://nodejs.org) (LTS).

```bash
npm install      # install dependencies (first time, and after package.json changes)
npm run dev      # run the site locally
```

The local address is `http://localhost:5173/`.

| Command | What it does |
|---|---|
| `npm run dev` | Local dev server with hot reload |
| `npm run build` | Builds the production site into `dist/` |
| `npm run preview` | Serves the `dist/` build locally (check before deploying) |
| `npm run lint` | Runs ESLint |
| `npm test` | Automated RSVP form tests (Playwright), no real answers sent |
| `npm run deploy` | Builds and publishes to GitHub Pages (`gh-pages`) |

---

## Project structure

```
├── index.html            # Title, favicon, noindex, link previews (Open Graph, Twitter)
├── vite.config.js        # `base` is the path the site is served from
├── public/
│   ├── favicon.svg       # Browser tab icon
│   └── og-image.jpg      # Link preview image (1200×630)
└── src/
    ├── main.jsx          # Entry point, loads the fonts
    ├── App.jsx           # Language selection, UA/NL/DE switcher, envelope → site
    ├── Mail.jsx          # Animated envelope
    ├── WeddingSite.jsx   # Main page: hero, story, programme, venue, dress code, gifts…
    ├── programItems.js   # Day programme: times, titles, notes
    ├── ProgramFilm.jsx   # Programme over the living sea (tap a time to see that hour)
    ├── filmShader.js     # The sea and sky behind it (WebGL)
    ├── StillSea.jsx      # Still pictures of that sea: reduced motion or no WebGL (scripts/render-still-sea.mjs)
    ├── Travel.jsx        # "How to get there & where to stay"
    ├── Faq.jsx           # Frequently asked questions (expandable)
    ├── PhotoShare.jsx    # QR code + button for the shared photo album
    ├── CalendarButton.jsx# "Add to calendar" (Google + .ics for Apple/Outlook)
    ├── SiteNav.jsx       # Floating section menu and "back to top" button
    ├── Rsvp.jsx          # RSVP form (closes automatically after the deadline)
    ├── ContactLinks.jsx  # Clickable phone numbers (from config.js)
    ├── CountdownTimer.jsx# Countdown to the ceremony
    ├── ScrollReveal.jsx  # Fade-in on scroll
    ├── config.js         # Deadline, phone numbers, album link, calendar event
    ├── dates.js          # Deadline formatting / "is it closed?" check
    ├── guest.js          # Reads ?guest=Name from the link
    ├── index.css         # Tailwind, font, focus styles, reduced-motion rules
    └── assets/couple.webp# Couple photo
```

---

## Where to change things

| What to change | Where |
|---|---|
| **RSVP deadline** | `src/config.js` → `RSVP_DEADLINE` (`YYYY-MM-DD`). Shown in every language and closes the form after that day |
| **Phone numbers** | `src/config.js` → `CONTACTS` (shown in the RSVP note, FAQ and travel section) |
| **Photo album link (QR code)** | `src/config.js` → `PHOTO_UPLOAD_URL`. While empty, the photo section and its FAQ entry stay hidden |
| **When the photo QR code appears** | `src/config.js` → `PHOTO_SHARE_FROM` (`YYYY-MM-DD`, currently one week before the wedding). Add `?photos=preview` to the link to see it earlier |
| **Calendar event times** | `src/config.js` → `EVENT` (UTC; NL summer time = UTC+2). `startUtc` = guests gather (13:30), `partyStartUtc` = evening guests (19:30), `endUtc` = end (00:00). Event texts are in `src/CalendarButton.jsx` |
| **Day programme (times and titles)** | `src/programItems.js` (`forPartyOnly: true` = evening guests only). The sky for each time is in `HOUR` in `src/ProgramFilm.jsx`. If you change times, also update `src/Faq.jsx` ("What time…") and `src/CalendarButton.jsx` descriptions |
| **Countdown target** | `src/WeddingSite.jsx` (`targetDate` on `CountdownTimer`) and the default in `src/CountdownTimer.jsx` |
| Main texts (story, venue, parking, dress code) | `src/WeddingSite.jsx`, the `translations` object (UA / NL / DE) |
| Travel and hotels | `src/Travel.jsx` (check availability and bus info before sending invitations) |
| FAQ questions and answers | `src/Faq.jsx` |
| Dress code colours | `src/WeddingSite.jsx`, the `colors` array |
| Map and Google Maps button | `src/WeddingSite.jsx`, the `query=` parameter |
| Envelope text | `src/Mail.jsx` |
| Couple photo | replace `src/assets/couple.webp` |
| Link previews in messengers | `index.html` (`og:` and `twitter:` tags) and `public/og-image.jpg` |
| Font | `src/main.jsx` (imports) and `src/index.css` (`--font-serif`) |
| Floating menu items | `src/SiteNav.jsx`. Each item scrolls to the section with the same `id` (`program`, `venue`, `travel`, `dresscode`, `photos`, `faq`, `rsvp`) |

> Every text exists in four versions (UA / NL / DE / EN). When you change one, check the others.
> German and Dutch use the informal form of address (du/ihr, je/jullie).

---

## Personal links for guests

Add `?guest=Name` to the link. The name appears on the envelope exactly as written and is pre-filled in the RSVP form. Spaces can be written as `+` or `%20`.

```
https://YOUR-SITE/?guest=Ivan+Petrenko
https://YOUR-SITE/?guest=Ivan+Petrenko&type=party      ← evening guests
```

To create many links at once, put the names in column A of a Google Sheet and use this formula in B2 (replace the address with the real site address, and use `;` instead of `,` if your Sheets locale requires it):

```
="https://YOUR-SITE/?guest="&ENCODEURL(A2)
="https://YOUR-SITE/?guest="&ENCODEURL(A2)&"&type=party"
```

## Evening-guests version

Add `type=party` (e.g. `?type=party`). The programme is titled "Evening Programme" and shows only the evening items, the "Add to calendar" event starts at 19:30 and the FAQ gives the evening schedule.

---

## RSVP

- Responses go to a **Google Form** (`GOOGLE_FORM_URL` and the `entry.…` IDs in `src/Rsvp.jsx`). View them in that form's response sheet.
- **After the deadline** (`RSVP_DEADLINE`, end of that day on the guest's device) the form is replaced with "Responses are closed" plus the phone numbers. For a hard stop, also switch off "Accepting responses" in the Google Form on that date. To test the closed state, temporarily set the deadline to a past date.
- The "children" field in the Google Form is always sent as `0`. If you delete that question from the Google Form, also remove the matching `entry.1289813742` line in `Rsvp.jsx`.
- If you create a new Google Form, update `GOOGLE_FORM_URL` and every `entry.…` ID ("Get pre-filled link" in Google Forms shows them).

### Repeat replies

Guests can change their reply; the site never blocks a second answer, because plans and allergies change.

- After sending, the reply is remembered on the guest's device (localStorage). When they open their link again they see "You've already replied", what they answered and a **Change my reply** button that opens the form with their previous answers filled in.
- A changed reply is a new Google Form response marked `update`: `[Day · NL · update · #g001] …`. The `#id` stays last, so the sheet can still find it.
- On another phone or after clearing the browser the guest simply sees the form again; the sheet still matches the answer by `#id`.
- Every response stays in the responses sheet. The Guests tab of the guest sheet shows the newest reply per `#id` (Replies counts them); a "What changed" column compares it with the previous one (formula and steps in the project files, `rsvp/povtorni-vidpovidi.md`).

## Automated RSVP tests

`tests/rsvp.spec.js` opens the site the way a guest does (envelope → RSVP form) on a desktop
and a phone screen, fills in the form for the test links **g001–g005** and checks exactly what
would be sent to the Google Form: the tag (`[Day · NL · #g002]`), names, Yes/No, number of
adults, number of children and notes. It also checks the edge cases: the name is required,
a bad `id` is dropped, fewer children than invited, no internet, and the form closing after the deadline.

The request to Google is intercepted, so **no real answers reach the form, the sheet or WhatsApp**.

```bash
npx playwright install chromium   # first time only
npm test
```

| Link | What it checks |
|---|---|
| `?lang=ua&id=g001&guest=…` | 1 seat, no children, dietary note |
| `?lang=nl&id=g002&seats=2&guest=…` | Counter starts at 2 adults (guest can lower it to 1), can't pick more than 2 |
| `?lang=de&id=g003&seats=2&kids=2&guest=…` | 2 adults + 2 children with names and ages |
| `?lang=en&id=g004&type=party&seats=2&guest=…` | Evening guest |
| `?lang=nl&id=g005&seats=2&kids=1&guest=…` | Answer "No": 0 guests, companion dropped |

If you change a question in the Google Form, update the `entry.…` numbers in `Rsvp.jsx` **and** in `ENTRY` at the top of the test file.

## Photo album and QR code

1. Create a shared album/folder that guests can add photos to, for example a Google Photos shared album (guests need a Google account to add photos), a Dropbox file request (no account needed for uploading) or a Google Drive folder.
2. Open the link in a private/incognito window to confirm that strangers can really upload.
3. Paste the link into `PHOTO_UPLOAD_URL` in `src/config.js`. The FAQ then gets a "Where do I upload photos?" entry.
4. The section with the QR code, upload button and short how-to appears **automatically** from `PHOTO_SHARE_FROM` (start of that day on the guest's device), together with the "Photos" menu item. No new deploy is needed on that date. Until then the FAQ answer says on which date the QR code will appear. To check the section early, open the site with `?photos=preview`.
5. Printable table cards are in `print/`: `table-card-A6.pdf` (one A6 card per page, for a print shop), `table-cards-A4.pdf` (four A6 cards on A4 with cut lines, for a home printer), and `qr-photos.svg` / `qr-photos.png` (the QR code alone). If the album link changes, regenerate them with `node print/make-table-cards.mjs` (instructions at the top of that file) and scan a printed card before printing them all.

## Language

- The language is picked from the guest's browser: `de` → German, `nl` → Dutch, anything else → Ukrainian. Guests can switch with the UA / NL / DE buttons; the page's `lang` attribute follows the choice.
- Link previews in messengers (`og:` tags in `index.html`) are static and mention all four languages, because messengers do not run the site's code.

## Search engines and privacy

`index.html` contains `noindex, nofollow`, so Google and others should not list the site. Link previews in WhatsApp/Telegram/Viber/Facebook still work. Do not add a `robots.txt` that blocks everything: Facebook's link preview respects it and the preview would break.

## Accessibility

- Keyboard: the envelope, language switcher, calendar menu and FAQ work with the keyboard; focus is clearly visible.
- Form fields have proper labels; the language buttons announce which language is active.
- Guests who enabled "reduce motion" in their system get the page without moving animations; everyone else sees the animations as designed.
- Text colours were adjusted for better contrast, and all images and the map have translated descriptions.

---

## Deployment

### Current setup: GitHub Pages with a custom domain

```bash
npm run deploy
```

The site is published at `https://dennisenolena2027.nl` (domain bought at Hostinger, hosting stays on GitHub Pages).

- `public/CNAME` holds the domain, so every deploy keeps the custom domain set in GitHub. Do not delete it.
- `vite.config.js` has `base: '/'`, and `.env` has `VITE_SITE_URL=https://dennisenolena2027.nl` (used in link previews).
- DNS at Hostinger (Domains → DNS / Nameservers): four `A` records for `@` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`, and `CNAME` `www` → `olena-vdovych.github.io`. No other `A`, `AAAA` or `ALIAS` records for `@`.
- GitHub → repository Settings → Pages: Custom domain `dennisenolena2027.nl`, Enforce HTTPS on.
- The old address `https://olena-vdovych.github.io/wedding_website/` redirects to the new domain automatically.

---

## Pre-launch checklist

- [ ] All four languages checked on a phone (open the link from a messenger)
- [ ] A test RSVP shows up in the Google Form
- [ ] Phone numbers in `src/config.js` are correct
- [ ] Programme times, FAQ answers and calendar event match the final plan
- [ ] Hotel and bus information in `src/Travel.jsx` is still current
- [ ] `PHOTO_UPLOAD_URL` is set and uploading works from a private window
- [ ] Link preview looks right in WhatsApp / Telegram / Viber
- [ ] RSVP deadline in `src/config.js` is up to date