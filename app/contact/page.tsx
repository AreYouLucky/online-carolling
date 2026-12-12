import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { CONTACT_EMAIL, CONTACT_NAME, CONTACT_PHONE, telHref } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description:
    "Questions, carol requests or something not working? Here's how to reach E-Caroling.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-14 sm:px-8">
      <article className="page-text">
        <h1 className="font-display text-4xl sm:text-5xl">Contact</h1>
        <p className="lead">Questions, carol requests or a note that sounds off? We&rsquo;d love to hear it.</p>

        {CONTACT_NAME ? <p>E-Caroling is made by {CONTACT_NAME}.</p> : null}

        {CONTACT_EMAIL || CONTACT_PHONE ? (
          <>
            <ul>
              {CONTACT_EMAIL ? (
                <li>
                  Email: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
                </li>
              ) : null}
              {CONTACT_PHONE ? (
                <li>
                  Phone: <a href={telHref(CONTACT_PHONE)}>{CONTACT_PHONE}</a>
                </li>
              ) : null}
            </ul>
            <p>We usually reply within a few days, a little slower around Christmas Eve. 🎄</p>
          </>
        ) : (
          <p>Our contact details are being set up. Please check back soon.</p>
        )}

        <h2>Helpful things to include</h2>
        <ul>
          <li>For a sound problem: which carol, and roughly which line.</li>
          <li>For a broken carol link: what the page showed. Please don&rsquo;t send the link if your note is private.</li>
          <li>For a carol request: its name. It needs to be in the public domain, so most modern songs can&rsquo;t be added.</li>
        </ul>

        <h2>About payments</h2>
        <p>
          Pamasko links go to the carol sender&rsquo;s own payment service. We can&rsquo;t see or refund
          payments, so for money questions please contact the sender or that service. More on the{" "}
          <Link href="/privacy">privacy page</Link>.
        </p>
      </article>
    </main>
  );
}
