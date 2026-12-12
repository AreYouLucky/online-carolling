import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { CAROLS } from "@/lib/carols";
import { CHARACTERS } from "@/lib/characters";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description:
    "Why E-Caroling exists, how it works without accounts, and where its carols and characters come from.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-14 sm:px-8">
      <article className="page-text">
        <h1 className="font-display text-4xl sm:text-5xl">About E-Caroling</h1>
        <p className="lead">
          A little way to go caroling for someone when you can&rsquo;t stand at their gate.
        </p>

        <h2>Carolling, Filipino style</h2>
        <p>
          In the Philippines, Christmas starts early and carolling is part of it. Groups of kids and
          friends walk from house to house, sing at the gate, and call out{" "}
          <strong>&ldquo;Namamasko po!&rdquo;</strong> The family inside answers with a small{" "}
          <em>pamasko</em>, a Christmas gift of coins, candy or a treat, and everyone wishes each other a
          Maligayang Pasko.
        </p>
        <p>
          Lots of us now live far from the people we&rsquo;d sing for: titas abroad, lolas in the
          province, friends in other cities. E-Caroling brings the knock on the door to them.
        </p>

        <h2>How it works</h2>
        <ul>
          <li>
            You pick up to four carolers from {CHARACTERS.length} characters, a colour theme and one of{" "}
            {CAROLS.length} carols, then write a short note.
          </li>
          <li>You get a link. Send it in any chat app.</li>
          <li>
            Your friend opens it, taps the door, and the choir sings with the words on screen. They can
            toss the carolers candy, say salamat, and read your note.
          </li>
          <li>
            If you add your GCash or Maya number or QR (or a payment link), they can send you a pamasko. The
            money goes straight through GCash, Maya or that payment service; this site never touches it.
          </li>
        </ul>

        <h2>No accounts, no database</h2>
        <p>
          Everything about your carol (the singers, the song, the colours and your note) is stored
          inside the link itself. There&rsquo;s nothing to sign up for and nothing saved on our side, so
          anyone who has the link can open the carol. Share it the way you&rsquo;d share a card. The{" "}
          <Link href="/privacy">privacy page</Link> has the details.
        </p>

        <h2>The music and the characters</h2>
        <p>
          Every carol is in the public domain, and the music is played by your browser note by note.
          There are no recordings. The characters are Microsoft&rsquo;s open-source Fluent Emoji (MIT
          licence). Some wear a Santa hat drawn for this site.
        </p>
        <p>Carols you can send right now:</p>
        <ul>
          {CAROLS.map((c) => (
            <li key={c.id}>
              <strong>{c.title}</strong>: {c.credit}
            </li>
          ))}
        </ul>

        <h2>Say hello</h2>
        <p>
          Found a note that sounds off, or want a carol added? <Link href="/contact">Get in touch</Link>.
          Or go ahead and <Link href="/create">make a carol</Link>.
        </p>
      </article>
    </main>
  );
}
