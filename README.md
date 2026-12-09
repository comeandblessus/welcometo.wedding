# welcometo.wedding

**Welcome To Wedding**: wedding websites for Indian families. This is a static site on GitHub Pages with no build step.

| Path | What it is |
|---|---|
| `/` | Marketing page: themes, features, how it works, pricing, FAQ |
| `/riya-arjun/` | Demo: **Royal** theme (Udaipur, 5 functions) |
| `/ananya-kabir/` | Demo: **Marigold** theme (Amritsar, Punjabi) |
| `/meera-dev/` | Demo: **Ivory** theme (Goa, intimate) |
| `/lakshmi-karthik/` | Demo: **Sacred Temple** theme. Pick 1 of 7 temples with `temple:` in the config (preview any with `?temple=kedarnath` etc.) |
| `assets/temple-fx.js` | Temple theme's cinematic darshan intro (doors, bell sound, sunrise, petal shower) and on-site extras |
| `assets/temples.js` | The 7 temple crests: Kedarnath, Golden Temple, Kashi Vishwanath, Kamakhya, Jagannath, Somnath, Meenakshi |
| `/links/` | Tool for couples: personal link per family, WhatsApp send buttons, QR for printed cards |
| `assets/wedding.js` / `.css` | The wedding-site engine and the four themes |
| `tools/rsvp-sheet.gs` | Google Apps Script that writes RSVPs into a Google Sheet |

## Add a couple's site

1. Copy a demo folder: `cp -r riya-arjun priya-rahul`.
2. Edit `window.WEDDING` in `priya-rahul/index.html`. Set `slug`, `theme` (`royal` | `marigold` | `ivory` | `temple`, plus `temple: 'kedarnath'` etc. and `<script>` tags for `temples.js` and `temple-fx.js` before `wedding.js`, as in the temple demo), the names, the functions and the contacts.
   Any text field can be a plain string or `{ en: '…', hi: '…' }`. Times are ISO strings with `+05:30`.
   Photos go in the folder and are referenced as `photo: 'bride.jpg'` or `gallery: [{ src: '1.jpg', caption: '…' }]`.
3. RSVPs: set `rsvp.whatsapp` (e.g. `'919800000000'`), `rsvp.endpoint` (from `tools/rsvp-sheet.gs`), or both.
4. Commit and push. The site is live at `welcometo.wedding/priya-rahul/`.

## Guest-facing features

- Envelope opening animation with the guest's name, falling petals and optional music (`music: 'song.mp3'`)
- Scratch-to-reveal date card and a live countdown
- A card for every function: IST time, the guest's local time when they're abroad, venue, Maps link, dress-code colours, Google Calendar and .ics buttons
- RSVP for each function with headcount, no login, remembered on the device, sent to a Google Sheet and/or WhatsApp
- English ⇄ हिंदी toggle; `?lang=hi` opens the site in Hindi
- `?to=Sharma%20Family` greets the family by name and pre-fills their RSVP
- `noindex` on every wedding page; `prefers-reduced-motion` is respected
- Linking to a section (for example `#rsvp`) skips the envelope and jumps straight there
