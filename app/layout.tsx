import type { Metadata } from "next";
import Link from "next/link";
import Script from "next/script";
import { Bagel_Fat_One, Nunito } from "next/font/google";
import { Snowfall } from "@/components/Snowfall";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { TipButton } from "@/components/TipButton";
import { ADSENSE_CLIENT, SITE_NAME, siteUrl } from "@/lib/site";
import { DEFAULT_THEME, THEME_INIT_SCRIPT } from "@/lib/themes";
import "./globals.css";

const bagel = Bagel_Fat_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-bagel",
});

const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-nunito",
});

const DESCRIPTION =
  "Pick cute carolers and a Christmas song, then send the link. Your friend opens it and the choir sings at their door.";

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: "Online Carolling: send a singing Christmas carol",
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: "Send a singing Christmas carol 🎄",
    description: DESCRIPTION,
    images: [{ url: "/api/og", width: 1200, height: 630, alt: "Cute carolers singing at a door" }],
  },
  twitter: { card: "summary_large_image", images: ["/api/og"] },
  // Lets AdSense verify the site during review, before any ad slot exists.
  ...(ADSENSE_CLIENT ? { other: { "google-adsense-account": ADSENSE_CLIENT } } : {}),
};

const FOOTER_LINKS = [
  { href: "/about", label: "About" },
  { href: "/privacy", label: "Privacy" },
  { href: "/contact", label: "Contact" },
];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme={DEFAULT_THEME}
      suppressHydrationWarning
      className={`${bagel.variable} ${nunito.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col overflow-x-hidden">
        <Snowfall />

        <header className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 pt-4 sm:px-8">
          <Link href="/" className="font-display text-xl leading-none tracking-wide sm:text-2xl">
            Online Carolling
          </Link>
          <ThemeSwitcher />
        </header>

        <div className="relative z-10 flex flex-1 flex-col">{children}</div>

        <footer className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-4 px-5 py-8 text-sm text-ink-soft sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div>
            <nav aria-label="Site" className="flex flex-wrap gap-x-5 gap-y-1">
              {FOOTER_LINKS.map((l) => (
                <Link key={l.href} href={l.href} className="font-extrabold text-ink hover:underline">
                  {l.label}
                </Link>
              ))}
            </nav>
            <p className="mt-2">Every carol here is in the public domain. Maligayang Pasko! 🎄</p>
          </div>
          <TipButton className="self-start text-sm sm:self-auto" />
        </footer>

        {ADSENSE_CLIENT ? (
          <Script
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        ) : null}
      </body>
    </html>
  );
}
