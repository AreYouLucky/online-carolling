"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AdSlot } from "@/components/AdSlot";
import { Choir } from "@/components/Choir";
import { Entrance } from "@/components/realm/Entrance";
import { Flourish } from "@/components/realm/Scenery";
import { LetterCard } from "@/components/LetterCard";
import { TipButton } from "@/components/TipButton";
import { CAROLS, getCarol } from "@/lib/carols";
import { bandFor } from "@/lib/band";
import { getCharacter, type VoicePart } from "@/lib/characters";
import type { CarolPayload } from "@/lib/payload";
import { CarolPlayer } from "@/lib/synth";
import { buildTimeline, lineAt } from "@/lib/timeline";
import { MOVES, dance, type Move } from "./dance";
import { Door } from "./Door";
import { FxLayer, type FxHandle } from "./FxLayer";
import { Lyrics } from "./Lyrics";
import { PamaskoSheet, type Pamasko } from "./PamaskoSheet";
import { Reactions } from "./Reactions";
import { SCENE_NAMES, nextScene, type SceneId } from "./Scene";

type Stage = "door" | "greeting" | "singing" | "done";

/** Seconds between opening the door and the first note (the greeting). */
const GREETING = 1.9;
const AGAIN = 0.7;

const THANKS = [
  "Salamat po! 💖",
  "Maligayang Pasko! 🎄",
  "Thank you! 🥰",
  "Ang bait mo! ✨",
  "Merry Christmas! 🎁",
];

/** The builder, with this carol's names swapped: the visitor carols the sender back. */
function replyHref(carol: CarolPayload) {
  const params = new URLSearchParams({ to: carol.f });
  if (carol.to) params.set("from", carol.to);
  return `/create?${params}`;
}

/** A little routine, one move per lyric line, so the choir never stands still for long. */
const SOLO_MOVES: Move[] = ["flip", "cartwheel", "spin", "tumble"];

/** How long the magic flash takes to cover the stage, before the scene changes. */
const MAGIC_SWAP = 320;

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

type Props = {
  carol: CarolPayload;
  /** Shown to the sender from the builder: no ads, tip or "make your own" link. */
  preview?: boolean;
};

export function CarolPerformance({ carol, preview = false }: Props) {
  // The sender's carol first; after it, the visitor can request another.
  const [songId, setSongId] = useState(carol.s);
  /** What the choir calls out as the door opens (or as an encore starts). */
  const [greeting, setGreeting] = useState<string | null>(null);
  const song = getCarol(songId) ?? CAROLS[0];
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
  const [scene, setScene] = useState<SceneId>(carol.sc ?? "porch");
  const [magicCount, setMagicCount] = useState(0);
  const magicTimer = useRef<number | undefined>(undefined);
  const autoMagic = useRef(false);
  const dances = useRef(0);
  const stageBox = useRef<HTMLDivElement>(null);
  const band = useMemo(() => bandFor(carol.ch.length), [carol.ch.length]);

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
          const pct = Math.min(
            100,
            Math.max(0, ((beat - current.start) / (current.end - current.start)) * 100),
          );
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
      window.clearTimeout(magicTimer.current);
    },
    [],
  );

  // The song is over: a happy tumble from everyone.
  useEffect(() => {
    if (stage !== "done") return;
    const box = choirBox.current;
    const id = window.setTimeout(() => dance(box, "tumble", { stagger: 140 }), 250);
    return () => window.clearTimeout(id);
  }, [stage]);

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

  /** Poof! A flash, a burst of stars, a twirl, and the carolers are somewhere new. */
  function magic() {
    autoMagic.current = true;
    const next = nextScene(scene);
    setMagicCount((n) => n + 1);
    const stageRect = stageBox.current?.getBoundingClientRect();
    if (stageRect) fx.current?.sparkles(stageRect);
    dance(choirBox.current, "spin", { stagger: 60 });
    window.clearTimeout(magicTimer.current);
    magicTimer.current = window.setTimeout(() => {
      setScene(next);
      say(next === "porch" ? "Back home! 🏠" : `Ta-da! ✨ To ${SCENE_NAMES[next]}!`);
    }, MAGIC_SWAP);
  }

  /** Everyone dances, each with their own move. */
  function party() {
    const round = dances.current++;
    dance(choirBox.current, "jump", { stagger: 130, each: (i) => MOVES[(i + round) % MOVES.length] });
    const target = choirBox.current?.getBoundingClientRect();
    if (target) window.setTimeout(() => fx.current?.hearts(target), 500);
    say(["Sayaw tayo! 💃", "Party! 🎶", "Woohoo! 🕺", "Isa pa! 💫"][round % 4]);
  }

  // A move on every new line. Halfway through the first song, a magic trick takes everyone to the next scene
  // (unless the visitor has already done one).
  useEffect(() => {
    if (stage !== "singing" || line < 0 || line >= timeline.lines.length) return;
    const size = carol.ch.length;
    const box = choirBox.current;
    if (!autoMagic.current && line === Math.floor(timeline.lines.length / 2)) {
      magic();
      return;
    }
    switch (line % 4) {
      case 0:
        dance(box, "jump", { stagger: 120 });
        break;
      case 1:
        dance(box, SOLO_MOVES[Math.floor(line / 4) % SOLO_MOVES.length], { who: [line % size] });
        break;
      case 2:
        dance(box, "shimmy", { stagger: 60 });
        break;
      default:
        dance(box, "spin", { who: [line % size, (line + 2) % size], stagger: 150 });
    }
    // magic() only reads refs and setters; running this again for it would replay moves.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [line, stage, timeline.lines.length, carol.ch.length]);

  function celebrate() {
    fx.current?.confetti();
    hop(choirBox.current);
    say("Yehey! 🎉");
  }

  function sing(delay: number, carolToSing = song) {
    player.current?.stop();
    const p = new CarolPlayer(carolToSing, { parts, band, delay, onEnd: () => setStage("done") });
    p.setMuted(muted);
    p.start(); // inside the tap handler, so the browser allows sound
    // The first time the door swings open, a burst of light comes out.
    if (stage === "door") {
      window.setTimeout(() => {
        const rect = stageBox.current?.getBoundingClientRect();
        if (rect) fx.current?.sparkles(rect);
      }, 380);
    }
    player.current = p;
    setLine(-1);
    setRound((r) => r + 1);
    setStage("greeting");
  }

  /** An encore: the choir sings the carol the visitor asked for. */
  function request(id: string) {
    const next = getCarol(id);
    if (!next) return;
    setSongId(id);
    setGreeting(`${next.title}? Sige! 🎶`);
    sing(AGAIN, next);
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
    <div className="stage flex flex-col items-center text-center">
      {/* The show opens: clouds part, the curtain draws back, then the knock. */}
      <Entrance eyebrow={`${carol.f} presents`} title={`A carol for ${carol.to || "you"}`} />
      <FxLayer ref={fx} />

      <p className="info-eyebrow stage-eyebrow stage-intro [--d:2s]">
        {stage === "door" ? "Knock knock!" : `♪ ${song.title} ♪`}
      </p>
      <h1 className="realm-title stage-title mt-2 text-[clamp(1.6rem,5vw,2.6rem)] text-balance">
        {carol.f} is caroling you!
      </h1>
      <Flourish className="stage-intro mt-2 w-40 [--d:2.3s]" />

      <div
        ref={stageBox}
        className="stage-door stage-intro relative mt-10 [--d:2.35s]"
        data-open={stage !== "door"}
      >
        <span aria-hidden="true" className="stage-rays" />
        <Door
          open={stage !== "door"}
          onOpen={() => sing(GREETING)}
          from={carol.f}
          scene={scene}
          magic={magicCount}
        >
          {stage === "greeting" ? (
            <p className="greet-bubble">
              {greeting ?? (round > 1 ? "One more time! 🎶" : "Namamasko po! 🎶")}
            </p>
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
              band
            />
          </div>
        </Door>

        {stage !== "door" ? (
          <button
            type="button"
            onClick={toggleMute}
            aria-pressed={muted}
            className="btn-soft absolute -top-5 -right-5 z-30 size-12 p-0 text-xl"
          >
            <span aria-hidden="true">{muted ? "🔇" : "🔊"}</span>
            <span className="sr-only">Mute</span>
          </button>
        ) : null}
      </div>

      {stage === "door" ? (
        <p className="stage-hint stage-intro mt-12 max-w-sm text-lg text-balance [--d:2.7s]">
          <span aria-hidden="true">👆 </span>Tap the door to let them in. Turn your sound on!{" "}
          <span aria-hidden="true">🔊</span>
        </p>
      ) : null}

      {performing ? (
        <>
          <div className="mt-10 w-full">
            <Lyrics lines={timeline.lines} index={line} sweepRef={sweep} />
          </div>
          <div className="mt-1">
            <Reactions
              onCandy={giveCandy}
              onThanks={thank}
              onConfetti={celebrate}
              onMagic={magic}
              onDance={party}
              candies={candies}
            />
          </div>
          <button type="button" onClick={skip} className="stage-skip mt-3">
            Skip to the message <span aria-hidden="true">→</span>
          </button>
        </>
      ) : null}

      {stage === "done" ? (
        <div ref={endCard} tabIndex={-1} className="mt-14 w-full max-w-md outline-none">
          {/* The note, as a little letter with a wax seal */}
          <div className="stage-letter">
            <span aria-hidden="true" className="stage-seal">
              ★
            </span>
            <LetterCard from={carol.f} to={carol.to} message={carol.m} className="stage-letter-body" />
          </div>

          {pamasko ? (
            <div className="mt-10">
              <PamaskoSheet pamasko={pamasko} from={carol.f} />
            </div>
          ) : null}

          <div className="mt-10">
            <Reactions
              onCandy={giveCandy}
              onThanks={thank}
              onConfetti={celebrate}
              onMagic={magic}
              onDance={party}
              candies={candies}
            />
          </div>

          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={() => {
                setGreeting(null);
                sing(AGAIN);
              }}
              className="realm-cta"
            >
              Sing it again
            </button>
          </div>

          {/* Encore: any other carol, by request */}
          <div className="encore mt-10">
            <p className="encore-title">
              <span aria-hidden="true">🎶 </span>Request another carol
            </p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {CAROLS.filter((c) => c.id !== song.id).map((c) => (
                <button key={c.id} type="button" onClick={() => request(c.id)} className="encore-chip">
                  {c.title}
                </button>
              ))}
            </div>
          </div>

          {preview ? null : (
            <div className="carol-back mt-10">
              <p className="text-ink-soft">Made you smile? Send one right back.</p>
              <Link href={replyHref(carol)} className="btn-candy mt-3">
                <span aria-hidden="true">💌</span> Carol back to {carol.f}
              </Link>
            </div>
          )}

          {preview ? null : (
            <>
              <TipButton className="mt-6" />
              {/* The only ad on this page, and only after the song. */}
              <AdSlot className="mt-10" />
            </>
          )}
        </div>
      ) : null}

      {stage !== "door" ? (
        <details className="stage-lyrics mt-12 w-full max-w-md p-5 text-left">
          <summary className="cursor-pointer">All the lyrics</summary>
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
