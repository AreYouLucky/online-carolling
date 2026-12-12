"use client";

import { useId } from "react";
import { LIMITS } from "@/lib/payload";

export type MessageFields = { f: string; to: string; m: string; p: string };

type Props = {
  value: MessageFields;
  onChange: (patch: Partial<MessageFields>) => void;
  linkError: boolean;
};

const inputClass =
  "w-full rounded-2xl bg-surface px-4 py-3 text-base text-ink ring-1 ring-[color-mix(in_oklab,var(--ink),transparent_80%)] placeholder:text-ink-soft/70 focus:ring-3 focus:ring-primary focus:outline-none";

export function MessageForm({ value, onChange, linkError }: Props) {
  const id = useId();
  const messageLength = Array.from(value.m).length;

  return (
    <div className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-to`} className="mb-1.5 block font-extrabold">
            To
          </label>
          <input
            id={`${id}-to`}
            className={inputClass}
            value={value.to}
            maxLength={LIMITS.name}
            placeholder="Lola Nena"
            autoComplete="off"
            onChange={(e) => onChange({ to: e.target.value })}
          />
        </div>
        <div>
          <label htmlFor={`${id}-from`} className="mb-1.5 block font-extrabold">
            From
          </label>
          <input
            id={`${id}-from`}
            className={inputClass}
            value={value.f}
            maxLength={LIMITS.name}
            placeholder="Your name"
            autoComplete="given-name"
            required
            onChange={(e) => onChange({ f: e.target.value })}
          />
        </div>
      </div>

      <div>
        <label htmlFor={`${id}-msg`} className="mb-1.5 block font-extrabold">
          Message
        </label>
        <textarea
          id={`${id}-msg`}
          className={`${inputClass} min-h-28 resize-y`}
          value={value.m}
          maxLength={LIMITS.message * 2}
          rows={4}
          placeholder="Maligayang Pasko! Thank you for a wonderful year. 🎄"
          aria-describedby={`${id}-msg-count`}
          onChange={(e) => onChange({ m: e.target.value })}
        />
        <p
          id={`${id}-msg-count`}
          className={`mt-1 text-right text-sm tabular-nums ${messageLength > LIMITS.message ? "font-bold text-ink" : "text-ink-soft"}`}
        >
          {messageLength}/{LIMITS.message}
        </p>
      </div>

      <div>
        <label htmlFor={`${id}-link`} className="mb-1.5 block font-extrabold">
          Pamasko link <span className="font-normal text-ink-soft">(optional)</span>
        </label>
        <input
          id={`${id}-link`}
          type="url"
          inputMode="url"
          className={inputClass}
          value={value.p}
          maxLength={LIMITS.link}
          placeholder="https://…"
          autoComplete="off"
          aria-invalid={linkError}
          aria-describedby={`${id}-link-help`}
          onChange={(e) => onChange({ p: e.target.value })}
        />
        <p id={`${id}-link-help`} className={`mt-1.5 text-sm ${linkError ? "font-bold text-ink" : "text-ink-soft"}`}>
          {linkError
            ? "⚠️ Use a full link that starts with https://"
            : "Your GCash, Maya or PayPal payment link, if you'd like a little pamasko back. Leave it empty to skip."}
        </p>
      </div>
    </div>
  );
}
