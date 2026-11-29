# Samuel & Christeena — wedding invitation drafts

Five versions of the groom's-side invitation, each in its own folder, all
reading from one shared folder.

```
index.html          ← compare page linking all five
shared/
  hero.jpg          ← the photo (untouched original)
  og.jpg            ← 1200×630 WhatsApp preview, cropped around the hands
  invite.js         ← all wording, event details, map + Google Calendar links,
                      .ics generator (both events, Asia/Kolkata), countdown,
                      music toggle, film grain, photo framing helper
  base.css          ← colour tokens, desktop column, buttons, calendar menu
  fonts.css         ← Cormorant Garamond, Cormorant SC, Jost (Google Fonts)
  fonts-hand.css    ← Homemade Apple, Caveat, Special Elite (v2 only)
  music.mp3         ← (optional, not included) drop a file here to show the
                      music toggle; without it the toggle stays hidden
v1-dappled/  v2-darkroom/  v3-families/  v4-thread/  v5-candle/
```

Change a date, time, venue or link once in `shared/invite.js` and every
version updates.

## Before sharing on WhatsApp

WhatsApp only shows the preview image if `og:image` is an **absolute** URL.
After deploying, replace `../shared/og.jpg` in the chosen version's
`index.html` with the full address, e.g.
`https://your-domain.com/shared/og.jpg`.

`og.jpg` was made with macOS `sips` from `hero.jpg`:

```bash
sips -c 630 1200 --cropOffset 1065 0 shared/hero.jpg --out shared/og.jpg
```

(1200×630 window starting 1065px down and flush left, which centres it on
the clasped hands.)

## Preview locally

```bash
python3 -m http.server 8742
```

Then open `http://<this-computer's-LAN-IP>:8742/` on a phone on the same Wi-Fi.
