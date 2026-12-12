/**
 * A carol lives entirely in its link: /c?d=<base64url JSON>. No database.
 *
 * Everything decoded from a URL is untrusted. `normalizeCarol` is the single
 * gate: unknown ids fall back to defaults, text is trimmed and capped, and the
 * pamasko link must be a plain https URL.
 *
 * Imports use .ts extensions so `node --test` can load this file directly.
 */
import { CAROLS, DEFAULT_CAROL } from "./carols.ts";
import { DEFAULT_CHOIR, MAX_CHOIR, isCharacterId, type CharacterId } from "./characters.ts";
import { DEFAULT_THEME, isThemeId, type ThemeId } from "./themes.ts";

export const PAYLOAD_VERSION = 1;

export const LIMITS = {
  name: 30,
  message: 200,
  link: 300,
  /** Longest `d` param we will try to decode. */
  encoded: 4000,
} as const;

export type CarolPayload = {
  v: typeof PAYLOAD_VERSION;
  /** theme */
  t: ThemeId;
  /** choir, 1–4 character ids in stage order */
  ch: CharacterId[];
  /** song id */
  s: string;
  /** from */
  f: string;
  /** to */
  to: string;
  /** message */
  m: string;
  /** optional pamasko link (https only) */
  p?: string;
};

/* ------------------------------------------------------------------ */
/* Text cleaning                                                       */
/* ------------------------------------------------------------------ */

// Control characters and bidi overrides (used to spoof text direction).
const UNSAFE_CHARS = /[\u0000-\u0009\u000B-\u001F\u007F‎‏‪-‮⁦-⁩]/g;

/** Caps by characters (code points), so emoji are never cut in half. */
function cap(text: string, max: number): string {
  const chars = Array.from(text);
  return chars.length > max ? chars.slice(0, max).join("") : text;
}

export function cleanName(value: unknown): string {
  if (typeof value !== "string") return "";
  return cap(value.replace(UNSAFE_CHARS, "").replace(/\s+/g, " ").trim(), LIMITS.name).trim();
}

export function cleanMessage(value: unknown): string {
  if (typeof value !== "string") return "";
  const text = value
    .replace(/\r\n?/g, "\n")
    .replace(UNSAFE_CHARS, "")
    .replace(/[^\S\n]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return cap(text, LIMITS.message).trim();
}

/**
 * Returns a safe https URL, or undefined. Rejects other protocols
 * (javascript:, data:, http:), embedded credentials and bare hostnames.
 */
export function cleanPamaskoLink(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const raw = value.trim();
  if (!raw || raw.length > LIMITS.link) return undefined;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return undefined;
  }
  if (url.protocol !== "https:") return undefined;
  if (url.username || url.password) return undefined;
  if (!url.hostname.includes(".")) return undefined;
  return url.href.length > LIMITS.link ? undefined : url.href;
}

/* ------------------------------------------------------------------ */
/* Normalizing                                                         */
/* ------------------------------------------------------------------ */

const CAROL_IDS = new Set(CAROLS.map((c) => c.id));

export function cleanChoir(value: unknown): CharacterId[] {
  const ids = Array.isArray(value) ? value.filter(isCharacterId) : [];
  const unique = [...new Set(ids)].slice(0, MAX_CHOIR);
  return unique.length ? unique : [...DEFAULT_CHOIR];
}

/** Turns anything (decoded JSON, a saved draft) into a valid carol. */
export function normalizeCarol(input: unknown): CarolPayload {
  const raw = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;
  const payload: CarolPayload = {
    v: PAYLOAD_VERSION,
    t: isThemeId(raw.t) ? raw.t : DEFAULT_THEME,
    ch: cleanChoir(raw.ch),
    s: typeof raw.s === "string" && CAROL_IDS.has(raw.s) ? raw.s : DEFAULT_CAROL,
    f: cleanName(raw.f),
    to: cleanName(raw.to),
    m: cleanMessage(raw.m),
  };
  const link = cleanPamaskoLink(raw.p);
  if (link) payload.p = link;
  return payload;
}

/* ------------------------------------------------------------------ */
/* Encoding                                                            */
/* ------------------------------------------------------------------ */

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(encoded: string): string {
  if (!/^[A-Za-z0-9_-]+$/.test(encoded)) throw new Error("not base64url");
  const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(base64 + "=".repeat((4 - (base64.length % 4)) % 4));
  const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

export function encodeCarol(payload: CarolPayload): string {
  const clean = normalizeCarol(payload);
  // Leave out empty optional fields to keep links short.
  const compact: Partial<CarolPayload> = { v: clean.v, t: clean.t, ch: clean.ch, s: clean.s, f: clean.f };
  if (clean.to) compact.to = clean.to;
  if (clean.m) compact.m = clean.m;
  if (clean.p) compact.p = clean.p;
  return toBase64Url(JSON.stringify(compact));
}

/**
 * Returns the carol, or null when the link is missing, mangled, from an
 * unknown future version, or has no sender name.
 */
export function decodeCarol(encoded: string | null | undefined): CarolPayload | null {
  if (!encoded || encoded.length > LIMITS.encoded) return null;
  let data: unknown;
  try {
    data = JSON.parse(fromBase64Url(encoded));
  } catch {
    return null;
  }
  if (typeof data !== "object" || data === null || (data as { v?: unknown }).v !== PAYLOAD_VERSION) {
    return null;
  }
  const carol = normalizeCarol(data);
  return carol.f ? carol : null;
}

export function carolPath(payload: CarolPayload): string {
  return `/c?d=${encodeCarol(payload)}`;
}
