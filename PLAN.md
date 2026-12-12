# 🎄 Online Carolling — Project Plan

> Cute carolers knock on your friend's door… through a link. ✨
> Cute (rounded, bouncy, kawaii) **but cool** (bold gradients, glassy cards, dark "Midnight Parol" mode).
> **No database.** Everything lives in the URL, so it deploys to Vercel as a plain Next.js app.

---

## 1. Concept

In the Philippines, carolers go house to house, sing at the gate and receive *pamasko* (a small Christmas gift). This app does the same thing online:

1. **The sender** builds a carol: picks a choir of cute characters, a theme colour, a song and a message.
2. They get a **shareable link**.
3. **The friend** opens it. Someone knocks on a door, the door opens, and the choir sings the carol with karaoke-style lyrics and a little synthesized melody.
4. The friend can send back cute reactions and, if the sender added one, tap **"Give pamasko"**.

---

## 2. User flows

### `/` — Landing
- A big hero with a looping demo choir (3 characters bobbing) on a snowy background.
- Headline: "Send a carol to someone you love 🎶". Button: **Start caroling**.
- A small "How it works" strip: Pick → Customize → Share.

### `/create` — Carol builder (4 steps + preview)
| Step | What the user does |
|---|---|
| 1. Choir | Pick **1–4 characters** from the character grid. Tap again to remove one. Order = left to right on stage. |
| 2. Theme | Pick one of 5 themes. The whole page re-themes live. |
| 3. Carol | Pick a song. A ▶ button plays a 5-second preview. |
| 4. Message | `From` (≤ 30 chars), `To` (≤ 30 chars), message (≤ 200 chars), optional **pamasko**: No pamasko, **GCash** or **Maya** (mobile number), or **Payment link** (`https://` only). |
| Preview | Live mini-stage with the result, then **Copy link**, **Share** (Web Share API on phones), **Open preview**. |

Builder state is also saved to `localStorage`, so a page refresh does not lose work.

### `/c?d=<payload>` — Recipient
1. **Door scene**: "Knock knock! 🚪 {from} and friends are at your door." Tapping it opens the door. This tap is also needed by the browser to start audio.
2. **Performance**: the characters bounce in time with the beat, ♪ notes float up, and the lyric line lights up word by word.
3. **Message card**: "Dear {to}, {message} — {from}".
4. **Reactions**: 🍬 Give candy, 🙏 Salamat!, 🎉 Confetti. These are just fun animations and nothing is sent anywhere.
5. **Give pamasko** (only if the sender added one): opens a sheet.
   - **GCash/Maya:** the number in large type, a **Copy number** button, and 3 short steps (open the app, send money to the number, check the name it shows). There's no QR or deep link: GCash/Maya have no public send-to-number link, and a scannable QR Ph code can't be made from a number.
   - **Payment link:** an open button and a QR code.
   - Both end with *"Only send money to people you know."*
6. **Make your own carol →** goes to `/create`.

If the payload is missing or broken, show a friendly "This carol got lost in the snow ☃️" page with a link to `/create`.

---

## 3. No-database architecture

### Payload (in the URL)
```ts
// lib/payload.ts
type CarolPayload = {
  v: 1;            // schema version, so old links keep working
  t: ThemeId;      // "candy" | "mint" | "strawberry" | "ginger" | "parol"
  ch: CharId[];    // 1–4 character ids, e.g. ["santa","penguin","cat"]
  s: SongId;       // e.g. "jingle-bells"
  f: string;       // from, ≤ 30
  to: string;      // to, ≤ 30
  m: string;       // message, ≤ 200
  p?: string;      // optional pamasko https link, ≤ 300
  w?: "gcash" | "maya"; // optional pamasko wallet…
  n?: string;      // …and its PH mobile number, normalised to 09XXXXXXXXX (wins over p)
};
```
- **Encode**: `JSON.stringify` → UTF-8 bytes → **base64url** → `/c?d=...`. Use `TextEncoder` so emoji and Filipino text survive.
- **Decode**: base64url → JSON → **validate**. Ids must be on the allow-list, strings are trimmed and capped, and anything invalid falls back to defaults. Never trust the URL.
- A typical link is about 300–500 characters, which is fine for chat apps.

### Safety rules
- All user text is rendered as **plain React text**. Never use `dangerouslySetInnerHTML`.
- The pamasko link must pass `new URL(p)` with `protocol === "https:"`. Anything else is dropped silently.
- A wallet number must be a Philippine mobile number (`09…`, `+639…`, `639…`, or `9…` with spaces or dashes). It's stored as `09XXXXXXXXX`. Bad numbers or unknown wallets are dropped. The builder warns that anyone with the link can see the number, and it's never in previews.
- Pamasko links open with `rel="noopener noreferrer" target="_blank"`.

### Link previews (Messenger, Viber, etc.)
- `app/c/page.tsx` → `generateMetadata({ searchParams })` (note that `searchParams` is **async** in Next 16) sets:
  - title: `"{from} is caroling you! 🎄"`
  - description: the first ~80 characters of the message
  - `openGraph.images`: `/api/og?d=<same payload>`
- `app/api/og/route.tsx` → `ImageResponse` from `next/og`. It draws the theme gradient, the chosen characters and "{from} is caroling you!".

### Rendering / hosting
- `/` and `/create` are fully static.
- `/c` is rendered per request only for metadata. The performance itself is a client component.
- `/api/og` is the only function, and it is cheap and cacheable.
- **No env vars, no database, no storage.** Works on Vercel's free tier.

> ⚠️ This repo uses **Next.js 16.5**. Read `node_modules/next/dist/docs/` before coding, especially `app/getting-started/metadata-and-og-images.md`, `app/getting-started/fonts.md` and `app/getting-started/server-and-client-components.md`.

---

## 4. Themes 🎨

Themes are CSS variables set under `[data-theme="..."]` in `app/globals.css` and exposed to Tailwind v4 through `@theme inline`.

| Id | Name | Vibe | bg gradient | primary | accent | text |
|---|---|---|---|---|---|---|
| `candy` | Candy Cane | classic & sweet | `#fff5f5 → #ffd6d6` | `#e63946` | `#2a9d8f` | `#3b1f1f` |
| `mint` | Mint Frost | icy & fresh | `#effffa → #cdeffd` | `#2ec4b6` | `#7aa7ff` | `#12343b` |
| `strawberry` | Strawberry Milk | soft & kawaii | `#fff0f6 → #ffd1e8` | `#ff6fae` | `#ffb703` | `#4a1f33` |
| `ginger` | Gingerbread | cozy & warm | `#fff8ec → #f3d9b1` | `#b5651d` | `#d62828` | `#3d2413` |
| `parol` | **Midnight Parol** | the *cool* one 🌙 | `#0b1026 → #1d2b64` | `#ffd166` | `#ef476f` | `#f5f3ff` |

Each theme also defines `--surface` (glassy card, e.g. `rgb(255 255 255 / .6)`, or `/ .08` for parol), `--snow` and `--glow`.

**Fonts** (`next/font/google`): **Bagel Fat One** for headings (chunky and cute, with "sticker" letters that have a primary-colour offset shadow and a slight tilt) and **Nunito** for body text.

**Contrast note:** Mint and Strawberry primaries are too light for text on their background. Headings therefore use `--ink` with a primary-coloured shadow, and buttons use `--on-primary` (dark on light primaries).

**Shape language**: `rounded-3xl` cards, chunky buttons with a 4px bottom "shadow lip" that squishes on press, soft glow on the primary colour, sticker-style white outlines on characters.

---

## 5. Characters 🧸

The main asset set is **Microsoft Fluent Emoji 3D** (MIT). The PNGs are downloaded once into `public/characters/` and served locally, never hot-linked.

| Id | Name | Source emoji | Voice (octave shift) | Personality animation |
|---|---|---|---|---|
| `santa` | Santa | 🎅 Santa Claus | −1 | slow jolly sway |
| `mrsclaus` | Mrs. Claus | 🤶 Mrs. Claus | 0 | gentle bob |
| `snowman` | Snowman | ⛄ Snowman | −1 | wobble |
| `reindeer` | Reindeer | 🦌 Deer | 0 | hop |
| `penguin` | Penguin | 🐧 Penguin | +1 | waddle (side tilt) |
| `polarbear` | Polar Bear | 🐻‍❄️ Polar Bear | −1 | big squash & stretch |
| `elf` | Elf | 🧝 Elf | +1 | fast bounce |
| `angel` | Angel | 👼 Baby Angel | +1 | float up/down |
| `cat` | Cat | 🐱 Cat Face + SVG Santa hat overlay | +1 | head tilt |
| `parol` | Parol Star ⭐ (mascot) | 🌟 Glowing Star, or a custom SVG parol | 0 | spin & twinkle |

Each character in `lib/characters.ts`:
```ts
{ id, name, src: "/characters/santa.png", voice: -1, anim: "sway", hat?: boolean }
```

**Motion** (CSS keyframes, about 2–3 KB in total):
- `idle`: soft bob, with a random delay per character so they don't move in sync.
- `sing`: squash-and-stretch on each beat (driven by a CSS variable `--beat` set from the synth clock) plus floating ♪ ♫ notes.
- `react`: a jump plus a heart burst when the friend taps a reaction.
- All of this is turned off or reduced when the OS asks for reduced motion (`prefers-reduced-motion`).

---

## 6. Music & lyrics 🎶

**No audio files.** Melodies of **public-domain** carols are stored as note arrays and played with the **Web Audio API** as a cute bell or chiptune synth (an oscillator plus a short envelope, and a little reverb using a delay node). This avoids any copyright problems with recordings or modern arrangements.

```ts
// lib/carols.ts
{
  id: "jingle-bells",
  title: "Jingle Bells",
  bpm: 120,
  notes: [["E4",1],["E4",1],["E4",2], ...],   // [pitch, beats]
  lyrics: [{ beat: 0, text: "Jingle bells, jingle bells" }, ...],
}
```
- The lyrics component highlights the current line from the synth's beat clock.
- Each character's `voice` shifts the octave, so a bigger choir sounds layered: simple harmony using a 3rd/5th shift on extra characters.
- There is a mute toggle 🔇, and lyrics still work with audio off.

### Carol list
| Id | Title | Status |
|---|---|---|
| `jingle-bells` | Jingle Bells (1857) | ✅ public domain |
| `silent-night` | Silent Night (1818) | ✅ public domain |
| `deck-the-halls` | Deck the Halls | ✅ public domain (traditional) |
| `we-wish-you` | We Wish You a Merry Christmas | ✅ public domain (traditional) |
| `joy-to-the-world` | Joy to the World (1719/1839) | ✅ public domain |
| `o-christmas-tree` | O Christmas Tree | ✅ public domain (traditional), English words are our own translation |
| `sa-may-bahay` | Sa May Bahay ang Aming Bati 🇵🇭 | ❌ **left out for now** (owner's decision): no melody source we could verify |
| — | Ang Pasko ay Sumapit, Christmas in Our Hearts, etc. | ❌ **excluded**: modern copyrighted OPM |

The default carol is **Jingle Bells**. For the full carol, use 1–2 verses and the chorus to keep it under about 60 seconds.

**As built (milestone 2):** melodies live in `lib/carols.ts` as one lyric line per melody phrase (`"G4:.75 A4:.25 …"`, parsed by `lib/music.ts`). `npm run check:carols` checks every carol for range, whole bars and syllables vs notes. The 6 carols run 43–58 s each.

---

## 7. Decorations (hand-made, no licence issues)
- ❄️ **Snowfall**: a full-screen `<canvas>` with about 80 flakes in the theme's `--snow` colour. It pauses when the tab is hidden.
- 🌟 **Parol** lanterns swinging at the top (inline SVG).
- 💡 String lights along the stage edge that blink in time with the beat.
- 🚪 **Door**: a CSS 3D door with a wreath that swings open on tap.
- 🎉 Confetti is a small canvas burst; build it or use `canvas-confetti` (about 6 KB).

---

## 8. File structure

```
app/
  layout.tsx            # fonts, <html data-theme>, Snowfall
  globals.css           # theme tokens + keyframes
  page.tsx              # landing
  create/page.tsx       # builder (client)
  c/page.tsx            # recipient: generateMetadata + <CarolPlayer/>
  api/og/route.tsx      # OG image
  about/page.tsx  privacy/page.tsx  contact/page.tsx   # needed for AdSense
components/
  AdSlot.tsx  TipButton.tsx
  Choir.tsx  Character.tsx  Stage.tsx
  CharacterPicker.tsx  ThemePicker.tsx  CarolPicker.tsx  MessageForm.tsx
  Door.tsx  Lyrics.tsx  CarolPlayer.tsx
  PamaskoButton.tsx  Reactions.tsx  Confetti.tsx  Snowfall.tsx  MuteToggle.tsx
lib/
  payload.ts            # encode/decode/validate
  themes.ts             # theme list + tokens
  characters.ts         # character list
  carols.ts             # melodies + lyrics
  synth.ts              # Web Audio player + beat clock
public/
  characters/*.png      # Fluent Emoji 3D (MIT)
  ads.txt               # AdSense publisher declaration
CREDITS.md              # every asset + licence
```

**New dependencies (small):** `qrcode` (QR for pamasko) and optionally `canvas-confetti`. Nothing else is needed.

---

## 9. Accessibility & UX
- Mobile-first: the stage fits a 360px-wide phone and the choir wraps to 2×2.
- Every character `<img>` has alt text ("Penguin caroler").
- Visible focus rings in the theme's accent colour. All pickers work with the keyboard (radio-group pattern).
- The lyrics are always on screen, so the app works without sound.
- Colour contrast is checked for each theme (text on surface ≥ 4.5:1).

---

## 10. Earning 💰 (ads + tips)

The site owner can earn in two ways. Both still work with **no database**.

### A. Google AdSense (main income)

**Before applying**
- **Get a custom domain** (e.g. `carolling.ph` or `carolmo.com`) and connect it in Vercel. AdSense reportedly rejects `*.vercel.app` sites because you don't own that domain.
- **Add the pages AdSense reviewers look for:** `/about`, `/privacy` (must mention that Google uses cookies to show ads) and `/contact` (a simple email link is enough).
- **Show real content.** The landing page should have more than one button, so add "How it works", the carol list, and maybe a short "Paskong Pinoy carolling traditions" section.
- **Expect a wait.** Approval can take days to weeks. Apply early, well before peak season in December.

**Where ads go** (the carol experience comes first: never interrupt the song)
| Page | Slot | Rule |
|---|---|---|
| `/` landing | 1 banner below the hero, 1 near the footer | never above the "Start caroling" button |
| `/create` | 1 banner below the wizard / beside it on desktop | never between form fields or over the Copy link button |
| `/c` recipient | 1 banner on the **end card**, after the song finishes | ❌ no ads on the door scene or during the performance |

- At most **2 ad slots** visible per page, each labelled "Advertisement".
- **Do not turn on "Auto ads"** at first. They may place ads over the stage. Add manual slots only.
- In AdSense **Blocking controls**, block the **gambling, dating and sensitive** categories. This is a family Christmas site, and online gambling ads are common in PH.

**Implementation**
- Env var `NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX`. **If it is not set, ad slots render nothing**, so local development and pre-approval deploys stay clean.
- `app/layout.tsx` loads `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=...` once with `next/script` (`strategy="afterInteractive"`), only when the env var is set.
- `components/AdSlot.tsx` (client) renders `<ins class="adsbygoogle" data-ad-client data-ad-slot data-ad-format="auto" data-full-width-responsive="true">` and pushes `(adsbygoogle = window.adsbygoogle || []).push({})` on mount. It reserves its height to avoid layout jump, and gets a themed glassy frame so it doesn't clash with the theme.
- `public/ads.txt` contains `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0`.
- Add the ad and consent domains to the Content Security Policy if one is added later.

**Privacy & consent**
- Turn on AdSense's free **Privacy & messaging → European regulations** message. Google requires a certified consent banner for visitors from the EEA, UK and Switzerland.
- `/privacy` covers Google cookies, the fact that carol links hold their content in the URL (the server never stores it), and the Philippine Data Privacy Act.
- The site is family-friendly but **not made for children**. Don't mark it child-directed unless you want to, because that lowers earnings.

### B. "Support the creator" tips (works on day 1)
- A small **☕ Support this site** button in the footer and on the end card links to the owner's Ko-fi, Buy Me a Coffee or GCash QR.
- This is separate from the per-carol **pamasko** link, which goes to the *sender*. Label the two clearly so users don't mix them up.
- The owner's link is set with `NEXT_PUBLIC_TIP_URL` and is hidden if empty.

### ⚠️ Hosting note
Vercel's **Hobby (free) plan is for non-commercial use only**. Once the site earns from ads or tips, move to **Vercel Pro**, or check another host's terms. Budget for it, alongside the domain.

---

## 11. Milestones

1. **Foundation**: themes in `globals.css`, fonts, layout, snowfall, `data-theme` switching.
2. **Data**: `themes.ts`, `characters.ts`, `carols.ts`, and downloading the character PNGs plus `CREDITS.md`.
3. **Builder**: the `/create` wizard, `payload.ts` encode/decode with tests, copy/share link. ✅ Done: a one-page form with numbered steps and a live preview. Theme = site theme. Draft kept in localStorage via `use(browser())`. `npm test` runs `tests/payload.test.ts`. A basic `/c` page decodes links (full performance in 4).
4. **Recipient**: door, choir animation, `synth.ts`, karaoke lyrics. ✅ Done: the door knocks until tapped, then a "Namamasko po!" greeting and the song. Lyrics sweep with the audio clock (`lib/timeline.ts`). Mute, skip, sing again. Full lyrics in a collapsible section. The sender's theme is applied before first paint by the head script, and the visitor's own theme is restored on leaving. The builder's carol step has a ▶ preview (first two lines, with the chosen choir's voices).
5. **Pamasko & reactions**: link validation, QR sheet, confetti, reactions. ✅ Done: "Give pamasko" opens a sheet (native `<dialog>`, a bottom sheet on phones) with a QR code (`qrcode`, loaded only when opened), an Open button, Copy link and a safety note. Reactions (🍬 candy thrown into the choir, 🙏 Salamat with replies, 🎉 themed confetti) all run on one canvas, with no confetti library. They work during and after the song and are off for reduced-motion users (text feedback stays).
6. **Previews**: `generateMetadata` and the `/api/og` image. ✅ Done: `/c` builds its title, description and OG/Twitter image from the link (partial prerender: static shell, per-request metadata). The description leaves out the message so the carol stays a surprise. `htmlLimitedBots: /.*/` puts tags in `<head>` for every crawler, including Viber and Telegram, which aren't in Next's default list. `/api/og` draws the sender's theme and choir with Santa hats (Node runtime, Latin-subset Bagel Fat One TTF, sprites read from disk via `outputFileTracingIncludes`, cached 1 day / CDN 7 days). The home page and broken links get a general site card.
7. **Earning**: `/about`, `/privacy` and `/contact` pages, `AdSlot`, `ads.txt`, the tip button. Then buy a domain and apply to AdSense. ✅ Code done: everything is switched on by env vars (`NEXT_PUBLIC_ADSENSE_CLIENT`, `_ADSENSE_SLOT`, `_TIP_URL`, `_CONTACT_EMAIL`; see README) and renders nothing when they're unset. Placements: 2 on `/` (after the carolers, before the footer), 1 under the share panel on `/create`, 1 on the carol's end screen only. `/ads.txt` is generated from the client id. ⏳ Your part: domain, contact email, AdSense application.
8. **Polish & ship**: reduced motion, contrast pass, Lighthouse check (ads must not tank it), deploy to Vercel. ✅ Polish done:
   - **Contrast:** faded text raised to pass in all 5 themes.
   - **Reduced motion:** audited end to end.
   - **Lighthouse (mobile):** 100 accessibility, best practices and SEO everywhere except `/c`, which is noindex on purpose. Performance is about 95 home, about 80 builder (client-only draft restore) and about 90 carol.
   - **Fixes:** characters on screen at load now use `loading="eager"` (Next 16 deprecated `priority`), and the door's accessible name now contains "Tap to open".
   - **Preview images** slimmed from 300–350 KB to about 245 KB for WhatsApp.
   - **Launch basics:** star favicon, Apple icon, `robots.txt`, sitemap, friendly 404.
   - ⏳ **Deploy** needs the owner's GitHub and Vercel accounts (see README).

---

## 12. Deploy (Vercel)
1. Push the repo to GitHub.
2. In Vercel, use **Add New → Project**, import the repo and keep the default **Next.js** preset.
3. **Add the custom domain** under Project → Settings → Domains.
4. Environment variables (all optional):
   - `NEXT_PUBLIC_SITE_URL`: your custom domain (e.g. `https://carolling.ph`), used for absolute link-preview URLs. Without it, Vercel's production URL is used.
   - `NEXT_PUBLIC_ADSENSE_CLIENT`: set it after AdSense approval
   - `NEXT_PUBLIC_TIP_URL`: the owner's tip link
5. Deploy. 🎉 Test a shared link in Messenger or Viber to confirm the OG preview shows.
6. Switch to **Vercel Pro** once ads or tips go live (see §10).

---

## 13. Asset sources & licences

| Asset | Licence | Link |
|---|---|---|
| Fluent Emoji 3D (main characters) | MIT | <https://github.com/microsoft/fluentui-emoji> |
| Fluent Emoji 3D npm mirror | MIT | <https://npmjs.com/package/@lobehub/fluent-emoji-3d> |
| Fluent Emoji by-codepoint mirror | MIT (unofficial) | <https://github.com/ciffelia/fluent-emoji> |
| Animated Fluent Emoji (optional) | MIT | <https://github.com/microsoft/fluentui-emoji-animated> |
| Extra Christmas SVGs (optional) | CC0, but check each page | <https://freesvg.org/festive-christmas-icons> |
| "Cute Christmas Characters" set (optional) | Creative Commons, version unconfirmed, **check before use** | <https://tosvg.com/collections/cute-christmas-characters-a-collection-of-ad> |
| Carol melodies & public-domain status | Public domain | <https://imslp.org/wiki/The_One_Horse_Open_Sleigh_(Pierpont,_James)> · <https://www.submithub.com/story/copyright-free-public-domain-christmas-holiday-songs> |

### Earning references
- AdSense ads.txt guide: <https://developers.google.com/adsense/platforms/direct/ads-txt>
- AdSense site status / eligibility: <https://support.google.com/adsense/answer/12170222>
- Why AdSense rejects `*.vercel.app` (developer report, not official): <https://dev.to/morinaga/why-google-adsense-will-not-approve-a-vercelapp-site-110b>
- Vercel fair use (Hobby = non-commercial): <https://vercel.com/docs/limits/fair-use-guidelines>

> Rule: only **MIT, CC0 or public-domain** assets go into the app. Anything that needs attribution is listed in `CREDITS.md` and in a small "Credits" link in the footer.
