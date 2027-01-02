# Hosting backend (AWS)

Couples press **Publish** in the builder (`/create/`) and their site goes live at `https://<slug>.welcometo.wedding/`.

```
builder ──POST /publish──▶ Lambda (wtw-api, function URL) ──▶ DynamoDB (site owner key, RSVPs)
   │                          │ returns S3 upload forms
   └──upload index.html, og.jpg──▶ S3 (private) ◀── CloudFront *.welcometo.wedding
                                                      (CloudFront Function: host → /sites/<slug>/)
guests ──RSVP──▶ Lambda /rsvp?site=<slug>   (same body as tools/rsvp-sheet.gs)
```

- **Account / region:** AWS profile `wtw`, account 243047261954, region **us-east-2**. The organization's
  region rule only allows us-east-1/us-east-2/us-west-2. The certificate lives in us-east-1 (CloudFront requires it).
- **Ownership:** the first publish of an address returns a secret edit key; only its SHA-256 is stored. The builder keeps it
  in localStorage and in the saved project file. Lose both and the couple cannot update that address.
- **DNS (Squarespace):** `_ccfa14f777e7eed4233e6f76b27c3167` CNAME (certificate validation, keep it for renewals) and
  `*` CNAME → the CloudFront domain from `./deploy.sh info`.
- **Deploy:** `./backend/deploy.sh deploy` (packages `api/index.mjs`, updates the `wtw-hosting` stack, uploads `404.html`).
- **Cost:** pay-per-use; a few cents a month at small scale. AWS Budgets spend-limit rules in the organization will block
  new resources automatically if forecast spend nears the limit.

## Metrics

`assets/metrics.js` (loaded by `motion.js`, so every page and every exported site gets it) sends beacons to `POST /m`:
page views, Core Web Vitals, time visible, scroll depth, key actions and JS errors. No cookies or device storage: a visitor
is a daily-rotating hash of IP + browser + `SALT`. Off on localhost, in the builder preview, and with GPC / Do Not Track.
Bots and headless browsers are ignored.

Stored as per-host, per-day counters (`M#<host>` / `D#<yyyy-mm-dd>`, IST), errors as `E#<host>` (kept 30 days).
Dashboard: `https://welcometo.wedding/stats/` with the `ADMIN_KEY` from `~/.config/wtw/secrets.env` (never commit it).
Couples see their own visitor count under **Guest replies** in the builder.

## Invitation videos

`POST /video` (signed in, 10 a day per account) saves the job to `videos/jobs/<id>.json` and invokes **wtw-video**
asynchronously. wtw-video (Node 20, x86_64, 3 GB) opens `https://welcometo.wedding/assets/render.html` in headless Chrome
(@sparticuz/chromium), draws every frame with `assets/video.js` on a plain CPU canvas (two Chrome processes at once),
pipes JPEG frames to ffmpeg (H.264, the site's song as AAC) and uploads `videos/<id>.mp4`. About 30 s and ₹0.15 a video.
A paid site (or a free account) gets the clean video; anything else a watermarked preview, and only clean videos get a
download link (`POST /video/status`). S3 lifecycle: videos 30 days, job files 2 days (deleted once the video is made).

Not done yet: couples' own domains on the hosted version (CloudFront multi-tenant), login/payment before publishing,
rate limiting on /rsvp.
