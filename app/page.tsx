import type { Metadata } from "next";
import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { Character } from "@/components/Character";
import { Parol } from "@/components/Parol";
import { CarolSigil } from "@/components/realm/CarolSigil";
import { CloudBank } from "@/components/realm/Clouds";
import { ElementSigil, VOICE_ELEMENTS } from "@/components/realm/ElementSigil";
import { Flourish, Horizon, Motes, Starfield } from "@/components/realm/Scenery";
import { Moon, SantaSleigh } from "@/components/realm/Sleigh";
import { WelcomeMusic } from "@/components/realm/WelcomeMusic";
import { CHARACTERS } from "@/lib/characters";
import { SITE_DESCRIPTION, homeJsonLd, jsonLdScript, pageMetadata } from "@/lib/seo";
import "./realm.css";

export const metadata: Metadata = pageMetadata({ description: SITE_DESCRIPTION, path: "/" });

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

function SectionHeading({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center text-center">
      <h2 id={id} className="realm-heading reveal-heading text-[clamp(2rem,5vw,2.9rem)]">
        {children}
      </h2>
      <Flourish className="reveal-flourish mt-3 w-52" />
    </div>
  );
}

export default function Home() {
  return (
    <main className="realm flex flex-1 flex-col">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(homeJsonLd()) }} />

      {/* Hero: the parol floats in the carol circle under a winter night sky */}
      <section className="realm-sky relative -mt-20 overflow-hidden pt-20">
        <Starfield className="realm-stars absolute inset-0 size-full" />
        <Moon />
        <div className="sleigh-flight">
          <SantaSleigh className="block w-full" />
        </div>
        <Motes />
        <CloudBank side="left" />
        <CloudBank side="right" />

        <div className="realm-hero-content relative z-10 mx-auto flex max-w-5xl flex-col items-center px-5 pt-10 text-center sm:pt-14">
          <div className="realm-relic relative w-32 sm:w-56">
            <CarolSigil className="realm-sigil" />
            <Parol className="relative w-full" />
          </div>

          <h1 className="realm-title mt-8 text-[clamp(2.3rem,10.4vw,6.6rem)] sm:mt-10">Namamasko po!</h1>
          <Flourish className="realm-fade mt-4 w-60 [--d:1.2s]" />

          <p className="realm-fade mt-6 max-w-[36ch] text-lg leading-relaxed text-ink-soft [--d:1.3s] sm:text-xl">
            Pick your carolers and a song, then send the link. When your friend opens it, your little choir
            knocks and starts to sing.
          </p>

          <Link href="/create" className="realm-cta realm-fade mt-8 [--d:1.45s] sm:mt-10">
            Start a carol
          </Link>
        </div>

        <Horizon className="relative z-[1] mt-14 block h-40 w-full sm:mt-10 sm:h-60" />
      </section>

      {/* The roster */}
      <section aria-labelledby="carolers" className="mx-auto w-full max-w-6xl px-5 pt-16 sm:px-8">
        <SectionHeading id="carolers">Meet the carolers</SectionHeading>
        <p className="mx-auto mt-4 max-w-[46ch] text-center text-ink-soft">
          Pick up to four for your choir. Each voice glows with its own light. Hover or tap to say hi.
        </p>

        <ul className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-5">
          {CHARACTERS.map((c) => {
            const element = VOICE_ELEMENTS[c.part];
            return (
              <li
                key={c.id}
                className="roster-card"
                data-element={element.id}
                style={{ "--el": element.color } as React.CSSProperties}
              >
                <div className="roster-frame">
                  <div className="roster-inner">
                    <ElementSigil element={element.id} className="roster-sigil" />
                    <Character character={c} className="mx-auto mt-6 w-[68%]" />
                    <div className="roster-plate">
                      <span aria-hidden="true" className="roster-stars">
                        ★★★★★
                      </span>
                      <span className="roster-name">{c.name}</span>
                      <span className="text-sm text-ink-soft">
                        {element.name} {c.part}
                      </span>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <AdSlot className="mx-auto mt-24 max-w-3xl px-5 sm:px-8" />

      {/* How it works, as a quest log */}
      <section aria-labelledby="how" className="mx-auto w-full max-w-3xl px-5 pt-24 pb-10 sm:px-8">
        <SectionHeading id="how">How it works</SectionHeading>

        <div className="quest-panel mt-12">
          <span aria-hidden="true" className="quest-corner left-0 top-0" />
          <span aria-hidden="true" className="quest-corner right-0 top-0" />
          <span aria-hidden="true" className="quest-corner bottom-0 left-0" />
          <span aria-hidden="true" className="quest-corner right-0 bottom-0" />

          <ol className="flex flex-col gap-9">
            {STEPS.map((step, i) => (
              <li key={step.title} className="quest-step flex gap-5">
                <span aria-hidden="true" className="quest-marker">
                  <span>{i + 1}</span>
                </span>
                <div>
                  <h3 className="realm-step-title">{step.title}</h3>
                  <p className="mt-1.5 leading-relaxed text-ink-soft">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-11 flex justify-center">
            <Link href="/create" className="realm-cta">
              Start a carol
            </Link>
          </div>
        </div>
      </section>

      <AdSlot className="mx-auto mt-14 max-w-3xl px-5 sm:px-8" />

      <WelcomeMusic />
    </main>
  );
}
