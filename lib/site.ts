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
