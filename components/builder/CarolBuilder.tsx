"use client";

import { use, useEffect, useState } from "react";
import { browser } from "react-dom";
import { AdSlot } from "@/components/AdSlot";
import { Choir } from "@/components/Choir";
import { LetterCard } from "@/components/LetterCard";
import { CAROLS, DEFAULT_CAROL, getCarol } from "@/lib/carols";
import {
  DEFAULT_CHOIR,
  getCharacter,
  isCharacterId,
  MAX_CHOIR,
  type CharacterId,
  type VoicePart,
} from "@/lib/characters";
import {
  LIMITS,
  carolPath,
  cleanMessage,
  cleanName,
  cleanPamaskoLink,
  normalizeCarol,
} from "@/lib/payload";
import { useTheme } from "@/lib/use-theme";
import { CarolPicker } from "./CarolPicker";
import { CharacterPicker } from "./CharacterPicker";
import { MessageForm, type MessageFields } from "./MessageForm";
import { ShareActions } from "./ShareActions";
import { ThemePicker } from "./ThemePicker";

const DRAFT_KEY = "carol-draft";

/** What the person is typing. Kept raw (not trimmed) so typing feels normal. */
type Draft = MessageFields & { ch: CharacterId[]; s: string };

const EMPTY_DRAFT: Draft = { ch: [...DEFAULT_CHOIR], s: DEFAULT_CAROL, f: "", to: "", m: "", p: "" };

function loadDraft(): Draft {
  try {
    const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null") as Partial<Draft> | null;
    if (!saved || typeof saved !== "object") return EMPTY_DRAFT;
    const text = (v: unknown) => (typeof v === "string" ? v : "");
    const ch = Array.isArray(saved.ch)
      ? [...new Set(saved.ch.filter(isCharacterId))].slice(0, MAX_CHOIR)
      : EMPTY_DRAFT.ch;
    return {
      ch,
      s: typeof saved.s === "string" && CAROLS.some((c) => c.id === saved.s) ? saved.s : DEFAULT_CAROL,
      f: text(saved.f).slice(0, LIMITS.name),
      to: text(saved.to).slice(0, LIMITS.name),
      m: text(saved.m).slice(0, LIMITS.message * 2),
      p: text(saved.p).slice(0, LIMITS.link),
    };
  } catch {
    return EMPTY_DRAFT;
  }
}

function Step({ n, title, hint, children }: { n: number; title: string; hint?: string; children: React.ReactNode }) {
  const id = `step-${n}`;
  return (
    <section aria-labelledby={id}>
      <div className="mb-5 flex items-baseline gap-3">
        <span aria-hidden="true" className="sticker-title text-4xl">
          <span className="letter inline-block animate-none">{n}</span>
        </span>
        <div>
          <h2 id={id} className="font-display text-2xl sm:text-3xl">
            {title}
          </h2>
          {hint ? <p className="text-ink-soft">{hint}</p> : null}
        </div>
      </div>
      {children}
    </section>
  );
}

export function CarolBuilder() {
  use(browser("The draft is saved in localStorage."));

  const [draft, setDraft] = useState<Draft>(loadDraft);
  const [theme, setTheme] = useTheme();

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // Storage full or blocked; the builder still works, it just won't remember.
    }
  }, [draft]);

  const update = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));

  const linkError = draft.p.trim() !== "" && !cleanPamaskoLink(draft.p);
  const tooLong = Array.from(draft.m).length > LIMITS.message;
  const missing = [
    draft.ch.length === 0 && "Pick at least one caroler (step 1).",
    !cleanName(draft.f) && "Add your name in the From box (step 4).",
    tooLong && `Shorten your message to ${LIMITS.message} characters.`,
    linkError && "Fix the pamasko link, or leave it empty.",
  ].filter((m): m is string => typeof m === "string");

  const carol = normalizeCarol({ ...draft, t: theme });
  const song = getCarol(carol.s);
  const path = missing.length === 0 ? carolPath(carol) : null;

  return (
    <div className="mt-12 grid gap-14 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-12">
      <div className="grid gap-14">
        <Step n={1} title="Pick your choir" hint="Up to four. They line up in the order you pick them.">
          <CharacterPicker value={draft.ch} onChange={(fn) => setDraft((d) => ({ ...d, ch: fn(d.ch) }))} />
        </Step>
        <Step n={2} title="Choose a colour">
          <ThemePicker value={theme} onChange={setTheme} />
        </Step>
        <Step n={3} title="Choose a carol" hint="Tap ▶ to hear how your choir sounds.">
          <CarolPicker
            value={draft.s}
            onChange={(s) => update({ s })}
            parts={draft.ch.map((id) => getCharacter(id)?.part).filter((p): p is VoicePart => p !== undefined)}
          />
        </Step>
        <Step n={4} title="Write your message">
          <MessageForm value={draft} onChange={update} linkError={linkError} />
        </Step>
      </div>

      <aside aria-label="Preview and share" className="lg:sticky lg:top-6 lg:self-start">
        <div className="overflow-hidden rounded-4xl bg-surface shadow-[0_20px_50px_-20px_var(--glow)] ring-1 ring-[color-mix(in_oklab,var(--ink),transparent_88%)] backdrop-blur-sm">
          <div className="px-5 pt-5">
            <p className="text-sm text-ink-soft">
              Singing <span className="font-extrabold text-ink">{song?.title}</span>
            </p>
            {draft.ch.length ? (
              <Choir ids={draft.ch} className="mt-4" eager />
            ) : (
              <p className="grid h-32 place-items-center text-ink-soft">Your stage is empty.</p>
            )}
          </div>
          <LetterCard
            from={cleanName(draft.f)}
            to={cleanName(draft.to)}
            message={cleanMessage(draft.m)}
            className="mt-2 border-t border-dashed border-[color-mix(in_oklab,var(--ink),transparent_80%)] px-5 py-5"
          />
        </div>

        <div className="mt-6">
          <ShareActions path={path} missing={missing} from={carol.f} />
          <p className="mt-4 text-sm text-ink-soft">Your draft is saved on this device.</p>
        </div>

        <AdSlot className="mt-10" />
      </aside>
    </div>
  );
}
