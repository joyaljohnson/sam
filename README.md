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
                      background music, film grain, photo framing helper
  base.css          ← colour tokens, desktop column, buttons, calendar menu
  fonts.css         ← Cormorant Garamond, Cormorant SC, Jost (Google Fonts)
  fonts-hand.css    ← Homemade Apple, Caveat, Special Elite (v2 only)
  music.mp3         ← background song (Agam, "Walk of the Bride"); no button —
                      it starts on the guest's first tap (phones block sound
                      before that) and loops; volume is left to the phone
v1-dappled/  v2-darkroom/  v3-families/  v4-thread/  v5-candle/
```

Change a date, time, venue or link once in `shared/invite.js` and every
version updates.

## Live site (GitHub Pages)

Live at https://joyaljohnson.github.io/sam/ — deployed by the GitHub Actions
workflow in `.github/workflows/pages.yml` on every push to `main`.

Each version's `og:image` already points at
`https://joyaljohnson.github.io/sam/shared/og.jpg`, so WhatsApp can show the
preview. If you move to another domain, update `og:image` and `og:url`.

To republish after changes, just push to `main`.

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
