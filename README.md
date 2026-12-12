# 🎄 E-Caroling

Send a singing Christmas carol through a link. Pick up to four cute carolers, a colour theme and a public-domain carol, write a note, and share the link. Your friend taps the door, and the choir sings with karaoke lyrics. Then they can toss candy, say salamat, and send you *pamasko* if you added your GCash or Maya number or QR (or a payment link).

No accounts and no database: the whole carol lives inside the link. Built with Next.js 16 for Vercel.

See [PLAN.md](PLAN.md) for the design and [CREDITS.md](CREDITS.md) for every asset and licence.

## Run it locally

```bash
npm install
npm run dev        # http://localhost:3000
```

| Script | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / serve it |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (link format, timeline), Node's built-in runner |
| `npm run check:carols` | Checks every carol melody: range, whole bars, notes vs syllables |

## Environment variables

**All optional.** The site works with none of them, and each feature appears only once its variable is set. Locally, put them in `.env.local` (copy `.env.example`; it lists them all). Set them in Vercel → Project → Settings → Environment Variables, then redeploy (they're read at build time).

| Variable | Example | What it turns on |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://carolling.ph` | Absolute URLs in link previews. Set it once you have a custom domain. Without it, Vercel's production URL is used. |
| `NEXT_PUBLIC_CONTACT_NAME` | `Juan dela Cruz` | Your name in the footer ("Made by …") and on `/contact`. |
| `NEXT_PUBLIC_CONTACT_EMAIL` | `hello@carolling.ph` | Your email in the footer and on `/contact` (AdSense reviewers check for one). |
| `NEXT_PUBLIC_CONTACT_PHONE` | `+63 917 123 4567` | A tap-to-call number in the footer and on `/contact`. Digits, spaces, `+`, `-` and brackets only. |
| `NEXT_PUBLIC_TIP_URL` | `https://ko-fi.com/yourname` | "☕ Support this site" button in the footer and on the carol's end screen. https only. |
| `NEXT_PUBLIC_ADSENSE_CLIENT` | `ca-pub-1234567890123456` | Loads AdSense, adds the site-verification tag and serves `/ads.txt`. |
| `NEXT_PUBLIC_ADSENSE_SLOT` | `1234567890` | Your responsive display ad unit. Ad frames appear only when this **and** the client id are set. |

Values are checked, so a typo turns the feature off instead of breaking the page.

## Deploy to Vercel

1. Merge the work into `master` and push to a new GitHub repository.
2. In Vercel, use **Add New → Project**, import the repo and keep the **Next.js** preset. No build settings needed.
3. Deploy, then open a carol link from your phone to check the sound.
4. Paste a carol link into the [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/) or a Messenger chat to check the preview card.

> **Vercel plan:** the free Hobby plan is for non-commercial use. Once the site earns from ads or tips, switch to **Pro** (see PLAN.md §10).

## Turning on ads (Google AdSense)

1. **Buy a custom domain** and add it in Vercel → Settings → Domains. AdSense reportedly rejects `*.vercel.app` sites. Then set `NEXT_PUBLIC_SITE_URL`.
2. Set `NEXT_PUBLIC_CONTACT_EMAIL`, redeploy, and check `/about`, `/privacy` and `/contact`.
3. Apply at [adsense.google.com](https://adsense.google.com) with your domain. Set `NEXT_PUBLIC_ADSENSE_CLIENT` to your `ca-pub-…` id and redeploy so Google can verify the site. Approval can take days to weeks.
4. After approval:
   - Create a **responsive display ad unit** and put its id in `NEXT_PUBLIC_ADSENSE_SLOT`, then redeploy.
   - Under **Privacy & messaging**, turn on the **European regulations** consent message. The privacy page says visitors there are asked for consent.
   - Under **Blocking controls**, block gambling, dating and other sensitive categories (this is a family site).
   - Leave **Auto ads off**. The app places ads by hand: never at the door or during the song, never between form fields, at most two per page.

## How it fits together

```
app/            pages: / (landing), /create (builder), /c (the carol), /about, /privacy, /contact
                routes: /api/og (link-preview image), /ads.txt
components/     builder/ (the 4 steps), performance/ (door, lyrics, synth UI, reactions, pamasko)
lib/            payload (link format), carols + music + timeline + synth (the music), themes, characters, site config
tests/          node:test unit tests
scripts/        check-carols
```
