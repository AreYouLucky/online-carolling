"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AdSlot } from "@/components/AdSlot";
import { Choir } from "@/components/Choir";
import { LetterCard } from "@/components/LetterCard";
import { TipButton } from "@/components/TipButton";
import { CAROLS, getCarol } from "@/lib/carols";
import { getCharacter, type VoicePart } from "@/lib/characters";
import type { CarolPayload } from "@/lib/payload";
import { CarolPlayer } from "@/lib/synth";
import { buildTimeline, lineAt } from "@/lib/timeline";
import { Door } from "./Door";
import { FxLayer, type FxHandle } from "./FxLayer";
import { Lyrics } from "./Lyrics";
import { PamaskoSheet, type Pamasko } from "./PamaskoSheet";
import { Reactions } from "./Reactions";

type Stage = "door" | "greeting" | "singing" | "done";

/** Seconds between opening the door and the first note (the greeting). */
const GREETING = 1.9;
const AGAIN = 0.7;

const THANKS = ["Salamat po! 💖", "Maligayang Pasko! 🎄", "Thank you! 🥰", "Ang bait mo! ✨", "Merry Christmas! 🎁"];

/** Everyone hops, one after another. Skipped when the device asks for less motion. */
function hop(container: HTMLElement | null) {
  if (!container || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  container.querySelectorAll<HTMLElement>(".character").forEach((el, i) => {
    el.animate(
      [{ transform: "translateY(0)" }, { transform: "translateY(-22%)" }, { transform: "translateY(0)" }],
      { duration: 460, delay: i * 80, easing: "cubic-bezier(.3,1.5,.5,1)" },
    );
  });
}

export function CarolPerformance({ carol }: { carol: CarolPayload }) {
  const song = getCarol(carol.s) ?? CAROLS[0];
  const timeline = useMemo(() => buildTimeline(song), [song]);
  const parts = useMemo(
    () => carol.ch.map((id) => getCharacter(id)?.part).filter((p): p is VoicePart => p !== undefined),
    [carol.ch],
  );

  const [stage, setStage] = useState<Stage>("door");
  const [line, setLine] = useState(-1);
  const [muted, setMuted] = useState(false);
  const [round, setRound] = useState(0);
  const player = useRef<CarolPlayer | null>(null);
  const sweep = useRef<HTMLSpanElement>(null);
  const endCard = useRef<HTMLDivElement>(null);
  const choirBox = useRef<HTMLDivElement>(null);
  const fx = useRef<FxHandle>(null);
  const [candies, setCandies] = useState(0);
  const [bubble, setBubble] = useState<{ text: string; id: number } | null>(null);
  const bubbleTimer = useRef<number | undefined>(undefined);

  // Follow the audio clock: which line is sung, and how far through it.
  useEffect(() => {
    if (stage !== "greeting" && stage !== "singing") return;
    let frame = 0;
    const tick = () => {
      const p = player.current;
      if (p) {
        const beat = p.beatNow();
        const index = lineAt(timeline, beat);
        setLine((prev) => (prev === index ? prev : index));
        if (beat >= 0) setStage((s) => (s === "greeting" ? "singing" : s));
        const current = timeline.lines[index];
        if (current && sweep.current) {
          const pct = Math.min(100, Math.max(0, ((beat - current.start) / (current.end - current.start)) * 100));
          sweep.current.style.setProperty("--p", `${pct.toFixed(1)}%`);
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [stage, timeline]);

  // Move focus to the message when the song ends, for keyboard and screen reader users.
  useEffect(() => {
    if (stage === "done") endCard.current?.focus();
  }, [stage]);

  // Stop the music (and pending speech bubbles) if the visitor leaves the page.
  useEffect(
    () => () => {
      player.current?.stop();
      window.clearTimeout(bubbleTimer.current);
    },
    [],
  );

  function say(text: string) {
    setBubble({ text, id: Date.now() });
    window.clearTimeout(bubbleTimer.current);
    bubbleTimer.current = window.setTimeout(() => setBubble(null), 2200);
  }

  function giveCandy(button: HTMLElement) {
    const target = choirBox.current?.getBoundingClientRect();
    if (target) fx.current?.candy(button.getBoundingClientRect(), target);
    setCandies((n) => n + 1);
    window.setTimeout(() => {
      hop(choirBox.current);
      say("Salamat sa candy! 🍬");
    }, 650);
  }

  function thank() {
    say(THANKS[Math.floor(Math.random() * THANKS.length)]);
    hop(choirBox.current);
    const target = choirBox.current?.getBoundingClientRect();
    if (target) fx.current?.hearts(target);
  }

  function celebrate() {
    fx.current?.confetti();
    hop(choirBox.current);
    say("Yehey! 🎉");
  }

  function sing(delay: number) {
    player.current?.stop();
    const p = new CarolPlayer(song, { parts, delay, onEnd: () => setStage("done") });
    p.setMuted(muted);
    p.start(); // inside the tap handler, so the browser allows sound
    player.current = p;
    setLine(-1);
    setRound((r) => r + 1);
    setStage("greeting");
  }

  function skip() {
    player.current?.stop();
    setStage("done");
  }

  function toggleMute() {
    const next = !muted;
    setMuted(next);
    player.current?.setMuted(next);
  }

  const performing = stage === "greeting" || stage === "singing";
  const pamasko: Pamasko | null =
    carol.w && (carol.n || carol.q)
      ? { kind: "wallet", wallet: carol.w, number: carol.n, qr: carol.q }
      : carol.p
        ? { kind: "link", link: carol.p }
        : null;

  return (
    <div className="flex flex-col items-center text-center">
      <FxLayer ref={fx} />
      <p className="text-lg text-ink-soft">
        {stage === "door" ? "Knock knock! 🚪" : `${song.title} 🎶`}
      </p>
      <h1 className="mt-1 font-display text-4xl text-balance sm:text-6xl">{carol.f} is caroling you!</h1>

      <div className="relative mt-12">
        <Door open={stage !== "door"} onOpen={() => sing(GREETING)} from={carol.f}>
          {stage === "greeting" ? (
            <p className="greet-bubble">{round > 1 ? "One more time! 🎶" : "Namamasko po! 🎶"}</p>
          ) : bubble ? (
            <p key={bubble.id} className="greet-bubble">
              {bubble.text}
            </p>
          ) : null}
          <div ref={choirBox} className="absolute inset-x-[5%] bottom-[13%]">
            <Choir
              ids={carol.ch}
              state={stage === "singing" ? "sing" : "idle"}
              beatSeconds={60 / song.bpm}
              floor={false}
              size="w-1/4"
              eager
            />
          </div>
        </Door>

        {stage !== "door" ? (
          <button
            type="button"
            onClick={toggleMute}
            aria-pressed={muted}
            className="btn-soft absolute -top-5 -right-5 size-12 p-0 text-xl"
          >
            <span aria-hidden="true">{muted ? "🔇" : "🔊"}</span>
            <span className="sr-only">Mute</span>
          </button>
        ) : null}
      </div>

      {stage === "door" ? (
        <p className="mt-12 max-w-sm text-lg text-balance text-ink-soft">
          Tap the door to let them in. Turn your sound on! 🔊
        </p>
      ) : null}

      {performing ? (
        <>
          <div className="mt-10 w-full">
            <Lyrics lines={timeline.lines} index={line} sweepRef={sweep} />
          </div>
          <div className="mt-6">
            <Reactions onCandy={giveCandy} onThanks={thank} onConfetti={celebrate} candies={candies} />
          </div>
          <button type="button" onClick={skip} className="btn-soft mt-4">
            Skip to the message
          </button>
        </>
      ) : null}

      {stage === "done" ? (
        <div ref={endCard} tabIndex={-1} className="mt-12 w-full max-w-md outline-none">
          <LetterCard
            from={carol.f}
            to={carol.to}
            message={carol.m}
            className="lyric-current rounded-[28px] bg-surface p-6"
          />

          {pamasko ? (
            <div className="mt-8">
              <PamaskoSheet pamasko={pamasko} from={carol.f} />
            </div>
          ) : null}

          <div className="mt-8">
            <Reactions onCandy={giveCandy} onThanks={thank} onConfetti={celebrate} candies={candies} />
          </div>

          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => sing(AGAIN)} className="btn-soft">
              Sing it again
            </button>
            <Link href="/create" className="btn-soft">
              Make your own carol
            </Link>
          </div>

          <TipButton className="mt-6" />

          {/* The only ad on this page, and only after the song. */}
          <AdSlot className="mt-10" />
        </div>
      ) : null}

      {stage !== "door" ? (
        <details className="mt-12 w-full max-w-md rounded-3xl bg-surface p-5 text-left">
          <summary className="cursor-pointer font-extrabold">All the lyrics</summary>
          <div className="mt-3 space-y-1 text-ink-soft">
            {timeline.lines.map((l, i) => (
              <p key={i}>{l.text}</p>
            ))}
          </div>
        </details>
      ) : null}
    </div>
  );
}
