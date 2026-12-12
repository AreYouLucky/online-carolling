import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";

export const metadata: Metadata = pageMetadata({
  title: "Privacy",
  description:
    "What E-Caroling stores (almost nothing), how carol links work, and how ads and cookies are used.",
  path: "/privacy",
});

const UPDATED = "December 12, 2026";

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-14 sm:px-8">
      <article className="page-text">
        <h1 className="font-display text-4xl sm:text-5xl">Privacy</h1>
        <p className="lead">Short version: we don&rsquo;t keep your carols, and there are no accounts.</p>
        <p className="text-sm text-ink-soft">Last updated {UPDATED}</p>

        <h2>Your carols live in the link</h2>
        <p>
          When you make a carol, everything in it (your name, the recipient&rsquo;s name, your note,
          the singers, the song, the theme and any pamasko GCash or Maya number, QR or payment link) is
          packed into the link you share.
          We don&rsquo;t have a database and don&rsquo;t save carols.
        </p>
        <ul>
          <li>
            <strong>Anyone with the link can open the carol.</strong> Share it only with people you want
            to read it, and don&rsquo;t put anything in your note you wouldn&rsquo;t write on a
            Christmas card.
          </li>
          <li>
            When a link is opened, it is sent to our hosting provider (Vercel) like any web address.
            Hosting providers may keep short-lived technical logs (such as IP address and the page
            requested) for security and reliability.
          </li>
          <li>
            Chat apps that show link previews read the carol&rsquo;s title (&ldquo;Jan is caroling
            you!&rdquo;) and preview picture. Your note and any pamasko number or QR are left out of the
            preview.
          </li>
        </ul>

        <h2>What&rsquo;s saved on your device</h2>
        <ul>
          <li>Your colour theme choice.</li>
          <li>Your unfinished carol in the builder, so a refresh doesn&rsquo;t lose it.</li>
        </ul>
        <p>
          Both stay in your browser&rsquo;s local storage and are never sent to us. Clearing your
          browser data removes them.
        </p>

        <h2>Pamasko numbers, QR codes and links</h2>
        <p>
          A sender can add their own GCash or Maya mobile number and QR code, or a payment link (for
          example PayPal), so friends can send pamasko. Anyone who has the carol link can see that
          number, QR or link, so senders should share the carol only with people they know.
        </p>
        <p>
          When you upload a QR picture, it is read in your browser and never sent to us. Only the
          code&rsquo;s text goes into the carol link, and the picture itself isn&rsquo;t kept.
        </p>
        <p>
          Sending money happens entirely in the GCash, Maya or payment app, whose privacy policy
          applies. E-Caroling never sees, processes or stores payments. Only send money to people
          you know, and check the name your app shows before you send.
        </p>

        <h2>Ads and cookies</h2>
        <p>
          To keep the site free, we may show ads from Google AdSense. Ads never appear while the
          carolers are singing.
        </p>
        <ul>
          <li>
            Third-party vendors, including Google, use cookies to serve ads based on your prior visits
            to this website or other websites.
          </li>
          <li>
            Google&rsquo;s use of advertising cookies enables it and its partners to serve ads to you
            based on your visits to this site and/or other sites on the Internet.
          </li>
          <li>
            You can opt out of personalised advertising in{" "}
            <a href="https://myadcenter.google.com/" target="_blank" rel="noopener noreferrer">
              Google&rsquo;s My Ad Center
            </a>
            , or opt out of some third-party vendors&rsquo; use of cookies at{" "}
            <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">
              aboutads.info
            </a>
            .
          </li>
          <li>
            Learn more in{" "}
            <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">
              how Google uses cookies in advertising
            </a>
            .
          </li>
        </ul>
        <p>
          Visitors in the European Economic Area, the UK and Switzerland are asked for consent before
          personalised ads are shown.
        </p>

        <h2>Children</h2>
        <p>
          E-Caroling is family-friendly, but it isn&rsquo;t directed at children under 13, and
          we don&rsquo;t knowingly collect personal information from them.
        </p>

        <h2>Your rights</h2>
        <p>
          Because we don&rsquo;t store carols or accounts, there&rsquo;s usually nothing about you for
          us to look up, correct or delete. If you have a question under the Philippine Data Privacy
          Act of 2012 or any other privacy law, <Link href="/contact">contact us</Link>.
        </p>

        <h2>Changes</h2>
        <p>If this policy changes, we&rsquo;ll update this page and the date at the top.</p>
      </article>
    </main>
  );
}
