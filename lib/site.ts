/**
 * The site's public origin, for absolute URLs in link previews.
 *
 * 1. NEXT_PUBLIC_SITE_URL, once you have a custom domain (e.g. https://carolling.ph)
 * 2. Vercel's production URL in production, or the deployment URL in previews
 * 3. localhost for development
 */
export function siteUrl(): URL {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return new URL(explicit);
  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (process.env.VERCEL_ENV === "production" && production) return new URL(`https://${production}`);
  if (process.env.VERCEL_URL) return new URL(`https://${process.env.VERCEL_URL}`);
  return new URL(`http://localhost:${process.env.PORT ?? 3000}`);
}

export const SITE_NAME = "Online Carolling";

/* ------------------------------------------------------------------ */
/* Earning & contact. All optional: each feature appears only when its */
/* environment variable is set (in Vercel → Settings → Environment     */
/* Variables). Values are checked so a typo can't break the page.      */
/* ------------------------------------------------------------------ */

function env(value: string | undefined, pattern: RegExp): string | undefined {
  const v = value?.trim();
  return v && pattern.test(v) ? v : undefined;
}

/** AdSense publisher id, e.g. "ca-pub-1234567890123456". No value = no ads. */
export const ADSENSE_CLIENT = env(process.env.NEXT_PUBLIC_ADSENSE_CLIENT, /^ca-pub-\d{10,20}$/);

/** AdSense ad unit id (a responsive display unit), e.g. "1234567890". */
export const ADSENSE_SLOT = env(process.env.NEXT_PUBLIC_ADSENSE_SLOT, /^\d{6,20}$/);

/** The site owner's tip link (Ko-fi, Buy Me a Coffee, GCash…). https only. */
export const TIP_URL = env(process.env.NEXT_PUBLIC_TIP_URL, /^https:\/\/[^\s"'<>]+\.[^\s"'<>]+$/);

/** Public contact email, shown on /contact. */
export const CONTACT_EMAIL = env(process.env.NEXT_PUBLIC_CONTACT_EMAIL, /^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i);
