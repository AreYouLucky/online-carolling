import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { Character } from "@/components/Character";
import { Parol } from "@/components/Parol";
import { CHARACTERS } from "@/lib/characters";
import { StringLights } from "@/components/StringLights";

const HEADLINE = "Namamasko po!";

const STEPS = [
  {
    title: "Pick your carolers",
    body: "Choose up to four little singers: Santa, a penguin, a polar bear, a parol star and more.",
  },
  {
    title: "Choose a song and a colour",
    body: "Jingle Bells, Silent Night, Deck the Halls… Tap the ornaments at the top to try the colours.",
  },
  {
    title: "Send the link",
    body: "Your friend opens it, hears a knock, and the choir sings. No app and no sign-up.",
  },
];

/** Splits the headline into words and letters so each letter can pop in on its own. */
function StickerTitle({ text, className = "" }: { text: string; className?: string }) {
  let index = 0;
  return (
    <h1 aria-label={text} className={`sticker-title ${className}`}>
      {text.split(" ").map((word, w) => (
        <span key={w} aria-hidden="true">
          {w > 0 && " "}
          <span className="word">
            {[...word].map((char, c) => (
              <span key={c} className="letter" style={{ "--i": index++ } as React.CSSProperties}>
                {char}
              </span>
            ))}
          </span>
        </span>
      ))}
    </h1>
  );
}

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <section className="relative">
        <StringLights className="relative z-10" />

        <div className="relative mx-auto flex max-w-5xl flex-col items-center px-5 text-center">
          <div
            aria-hidden="true"
            className="hero-glow pointer-events-none absolute top-0 left-1/2 -z-10 size-[min(620px,130vw)] -translate-x-1/2"
          />
          <Parol className="-mt-20 w-48 sm:w-60" />

          <StickerTitle text={HEADLINE} className="mt-2 text-[clamp(3.4rem,12vw,7.25rem)]" />

          <p className="mt-7 max-w-[34ch] text-lg leading-relaxed text-ink-soft sm:text-xl">
            Pick your carolers and a song, then send the link. When your friend opens it, your
            little choir knocks and starts to sing.
          </p>

          <Link href="/create" className="btn-candy mt-10">
            Start a carol
          </Link>
        </div>
      </section>

      <section aria-labelledby="carolers" className="mx-auto w-full max-w-5xl px-5 pt-28 sm:px-8">
        <h2 id="carolers" className="font-display text-3xl sm:text-4xl">
          Meet the carolers
        </h2>
        <p className="mt-2 text-ink-soft">Pick up to four for your choir. Hover or tap to say hi.</p>
        <ul className="mt-10 flex flex-wrap justify-center gap-y-8">
          {CHARACTERS.map((c) => (
            <li key={c.id} className="flex w-1/3 flex-col items-center px-2 text-center sm:w-1/5 sm:px-3">
              <Character character={c} className="w-full max-w-28" />
              <span className="mt-3 font-extrabold leading-tight">{c.name}</span>
              <span className="text-sm text-ink-soft">sings {c.part}</span>
            </li>
          ))}
        </ul>
      </section>

      <AdSlot className="mx-auto mt-24 max-w-3xl px-5 sm:px-8" />

      <section aria-labelledby="how" className="mx-auto w-full max-w-5xl px-5 pt-28 pb-6 sm:px-8">
        <h2 id="how" className="font-display text-3xl sm:text-4xl">
          How it works
        </h2>
        <ol className="mt-10 grid gap-10 sm:grid-cols-3 sm:gap-8">
          {STEPS.map((step, i) => (
            <li key={step.title} className="flex gap-4 sm:flex-col sm:gap-3">
              <span aria-hidden="true" className="sticker-title text-5xl">
                <span className="letter inline-block animate-none">{i + 1}</span>
              </span>
              <div>
                <h3 className="text-xl font-extrabold">{step.title}</h3>
                <p className="mt-1.5 leading-relaxed text-ink-soft">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <AdSlot className="mx-auto mt-20 max-w-3xl px-5 sm:px-8" />
    </main>
  );
}
