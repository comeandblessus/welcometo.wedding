# welcometo.wedding

**Welcome To Wedding**: wedding websites for Indian families. This is a static site on GitHub Pages with no build step.

| Path | What it is |
|---|---|
| `/` | Marketing page: themes, features, how it works, pricing, FAQ |
| `/create/` | Website builder. **Skip the typing**: couples upload a card photo, WhatsApp screenshot, handwritten note or PDF (or paste text) and Amazon Nova Pro on Bedrock fills in the form (`POST /import`, signed-in, 10 a day, files never stored). Model: `ImportModel` stack parameter |
| `/riddhi-yash/` | Demo: **Royal** theme (Udaipur, 5 functions) |
| `/ananya-kabir/` | Demo: **Marigold** theme (Amritsar, Punjabi) |
| `/sakshi-dev/` | Demo: **Ivory** theme (Goa, intimate) |
| `/lakshmi-karthik/` | Demo: **Sacred Temple** theme. Pick 1 of 7 temples with `temple:` in the config (preview any with `?temple=kedarnath` etc.) |
| `/meera-aditya/` | Demo: **Destination Wedding** theme. Pick 1 of 7 places with `destination:` in the config (preview any with `?dest=goa` etc.) |
| `/priya-rohan/` | Demo: **Lite Invitation** (theme id `plain`), the free theme: just the details on a white page, no opening, scene, music or RSVP. An unpaid address may publish only this theme; the API stages the page under `pending/` and copies it live after checking it |
| `assets/temple-fx.js` | Temple theme's cinematic opening (sealed envelope, carved doors, parallax courtyard with lamps and jasmine, gold-foil names and kolam) and on-site extras |
| `assets/temples.js` | The 7 temple crests: Kedarnath, Golden Temple, Kashi Vishwanath, Kamakhya, Jagannath, Somnath, Meenakshi |
| `/links/` | Tool for couples: personal link per family, WhatsApp send buttons, QR for printed cards |
| `assets/wedding.js` / `.css` | The wedding-site engine and its themes (royal, marigold, ivory, destination, temple, plain) |
| `assets/live-scene.js` | Living hero scene for every theme: day/night lamp wave (night follows the time in India, `?night=1` / `?night=0` to preview), 3D tilt, tap ripples, swinging bell / lantern / wind chime or a playable dhol, wildlife by day and fireflies by night, and each theme's ritual: aarti (Temple), sky lanterns (Royal), dhol bhangra (Marigold), floating diyas (Ivory) |
| `assets/scenes/` | Generated scene artwork for Royal, Marigold and Ivory (day + lit night) and their props |
| `assets/motion.js` | Site-wide motion: word-by-word heading reveals, 3D card tilt with glare, magnetic buttons with ripples, price count-up, soft page transitions |
| `assets/temples/` | Painted temple illustrations (WebP, transparent; day and lit-night versions, plus the aarti thali and bell), generated with Codex image generation. Used for the crest, the opening courtyard, the landing picker and share cards |
| `assets/music/` | Temple recordings: Telugu kriti on veena (South), santoor & tabla from Kashi (North). Licences in `assets/music/CREDITS.md` |
| `assets/raag.js` | Live-composed wedding music (tanpura + bansuri in Raag Bhoopali, WebAudio) for `music: 'raag'` |
| `tools/make-cards.mjs` | Generates each couple's `og.jpg` (WhatsApp link preview) and `card.jpg` (downloadable invitation card) |
| `tools/rsvp-sheet.gs` | Google Apps Script that writes RSVPs into a Google Sheet |

## Add a couple's site

1. Copy a demo folder: `cp -r riddhi-yash priya-rahul`.
2. Edit `window.WEDDING` in `priya-rahul/index.html`. Set `slug`, `theme` (`royal` | `marigold` | `ivory` | `temple`, plus `temple: 'kedarnath'` etc. and `<script>` tags for `temples.js` and `temple-fx.js` before `wedding.js`, as in the temple demo), the names, the functions and the contacts.
   Any text field can be a plain string or `{ en: '…', hi: '…' }`. Times are ISO strings with `+05:30`.
   Photos go in the folder and are referenced as `photo: 'bride.jpg'` or `gallery: [{ src: '1.jpg', caption: '…' }]`.
3. RSVPs: set `rsvp.whatsapp` (e.g. `'919800000000'`), `rsvp.endpoint` (from `tools/rsvp-sheet.gs`), or both.
4. Generate the preview image and card: with a local server running (`python3 -m http.server 8765`), run `node tools/make-cards.mjs priya-rahul`, and update the `og:url` / `og:image` tags to the new slug.
5. Commit and push. The site is live at `welcometo.wedding/priya-rahul/`.

## Guest-facing features

- Envelope opening animation with the guest's name, falling petals and optional music (`music: 'song.mp3'`)
- Scratch-to-reveal date card and a live countdown
- A card for every function: IST time, the guest's local time when they're abroad, venue, Maps link, dress-code colours, Google Calendar and .ics buttons
- RSVP for each function with headcount, no login, remembered on the device, sent to a Google Sheet and/or WhatsApp
- English ⇄ second-language toggle: Hindi by default, or Marathi, Gujarati, Bengali, Punjabi, Tamil, Telugu, Kannada or Malayalam (`WEDDING.lang2`; those sites also load `assets/langs.js`). `?lang=hi` (or the site's language code) opens it in that language
- `?to=Sharma%20Family` greets the family by name and pre-fills their RSVP
- `noindex` on every wedding page; `prefers-reduced-motion` is respected
- Linking to a section (for example `#rsvp`) skips the envelope and jumps straight there

### Newer features
- The opening plays once per browser session; later visits go straight to the invitation. Add `?intro=1` to replay it, `?skip=1` to skip it.
- Temple theme with `music: 'raag'`: South temples play Tyagaraja's Telugu kriti "Kaligiyunte" on veena (CC0), North temples a santoor & tabla recording from Assi Ghat, Varanasi (CC BY 4.0, credited in the footer). The Golden Temple keeps its composed kirtan raag. Use `music: 'synth'` to always use the composed raag.
- `music: 'raag'` (other themes): live-composed music. Each temple has its own raag and instrument (override with `raag: 'kashi'` etc.), started when the invitation is opened, with a floating equaliser button to turn it off
- Wedding-day live mode: function cards show Happening now, Up next and Completed on their own. Preview any moment with `?now=2027-02-14T20:00:00%2B05:30`
- `livestream: { url }`: a "Watch it live" card that pulses LIVE while a function is on
- Blessings wall: `wishes: [...]` samples plus RSVP messages approved in the sheet (tick **Show on wall**)
- `cardImage: 'card.jpg'` adds a "Save invitation card" button for elders
- Private sites (builder, painted themes): the details are encrypted with the couple's passcode (AES-GCM, key from PBKDF2-SHA256, 300k rounds) and shipped as `window.WTW_LOCKED`; `assets/lock.js` asks for the passcode, unlocks the page and then loads the theme scripts listed in `window.WTW_SCRIPTS`. The shared link carries the passcode as `#k=…` (never sent to a server; removed from the address bar on open), and a device that opened it once remembers it. The title, description and WhatsApp preview image show no names or dates. Not on the free Lite theme, whose page the server checks before publishing.

## Website builder (`/create/`)

Couples design their own site at https://welcometo.wedding/create/ :

1. **Theme**: Royal, Marigold, Ivory or Sacred Temple (with the 7 temples), and music.
2. **Couple**: names, parents, date and muhurat time, city, blessing line, an optional second language (written automatically from the English), portraits.
3. **Functions**: one tap adds Mehendi, Haldi, Sangeet, Baraat, Pheras, Anand Karaj, Nikah, Muhurtham, Reception…, each with venue, map, dress-code colours and notes.
4. **Story**: a few lines and up to 8 gallery photos (resized on the device and embedded).
5. **Guests**: RSVP deadline, WhatsApp number or Google Sheet, family contacts, travel notes, livestream link.
6. **Publish**: pick a domain (with suggestions), download a ZIP (`index.html`, `og.jpg` link preview, `CNAME`, `README.txt`) and follow the DNS steps for Netlify, GitHub Pages or Cloudflare Pages, or send it to us to host.

The live preview is rendered from exactly the HTML that gets exported. Work is autosaved in the browser and can be saved/opened as a project file.
Exported sites set `window.WTW_BASE = 'https://welcometo.wedding'` and load the engine, themes and artwork from here (GitHub Pages serves them with `Access-Control-Allow-Origin: *`, which the canvas effects need). Every engine asset path goes through that base.
