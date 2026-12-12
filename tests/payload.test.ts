import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { DEFAULT_CAROL } from "../lib/carols.ts";
import { DEFAULT_CHOIR } from "../lib/characters.ts";
import { DEFAULT_THEME } from "../lib/themes.ts";
import {
  LIMITS,
  carolPath,
  cleanMessage,
  cleanName,
  cleanPamaskoLink,
  decodeCarol,
  encodeCarol,
  normalizeCarol,
  type CarolPayload,
} from "../lib/payload.ts";

const sample: CarolPayload = {
  v: 1,
  t: "parol",
  ch: ["santa", "penguin", "cat"],
  s: "silent-night",
  f: "Jan",
  to: "Lola Nena",
  m: "Maligayang Pasko po! 🎄\nSee you at Noche Buena.",
  p: "https://example.com/pay/jan",
};

/** Encodes raw JSON the way a hand-edited link would. */
const rawLink = (data: unknown) =>
  Buffer.from(JSON.stringify(data)).toString("base64url");

describe("encode / decode", () => {
  it("round-trips a full carol", () => {
    assert.deepEqual(decodeCarol(encodeCarol(sample)), sample);
  });

  it("keeps emoji and Filipino text intact", () => {
    const carol = { ...sample, f: "Niña ✨", m: "Salamat sa lahat! 💖🎁" };
    assert.deepEqual(decodeCarol(encodeCarol(carol)), carol);
  });

  it("produces URL-safe output", () => {
    const encoded = encodeCarol(sample);
    assert.match(encoded, /^[A-Za-z0-9_-]+$/);
    assert.ok(carolPath(sample).startsWith("/c?d="));
  });

  it("leaves out empty optional fields", () => {
    const carol = normalizeCarol({ ...sample, to: "", m: "", p: undefined });
    const json = JSON.parse(Buffer.from(encodeCarol(carol), "base64url").toString());
    assert.deepEqual(Object.keys(json).sort(), ["ch", "f", "s", "t", "v"]);
  });

  it("keeps a full-length carol link short enough to share", () => {
    const long: CarolPayload = {
      ...sample,
      f: "😀".repeat(LIMITS.name),
      to: "😀".repeat(LIMITS.name),
      m: "😀".repeat(LIMITS.message),
      p: "https://example.com/" + "a".repeat(250),
    };
    assert.ok(encodeCarol(long).length < LIMITS.encoded);
  });
});

describe("decode rejects broken links", () => {
  for (const [label, value] of [
    ["missing", null],
    ["empty", ""],
    ["not base64", "%%%"],
    ["not JSON", Buffer.from("hello").toString("base64url")],
    ["a JSON string", rawLink("hi")],
    ["unknown version", rawLink({ ...sample, v: 2 })],
    ["no sender name", rawLink({ ...sample, f: "   " })],
    ["too long", "a".repeat(LIMITS.encoded + 1)],
  ] as const) {
    it(label, () => assert.equal(decodeCarol(value), null));
  }
});

describe("decode cleans what it accepts", () => {
  it("falls back to defaults for unknown ids", () => {
    const carol = decodeCarol(rawLink({ v: 1, f: "Jan", t: "neon", s: "rickroll", ch: ["godzilla"] }));
    assert.ok(carol);
    assert.equal(carol.t, DEFAULT_THEME);
    assert.equal(carol.s, DEFAULT_CAROL);
    assert.deepEqual(carol.ch, DEFAULT_CHOIR);
  });

  it("drops duplicate and extra characters", () => {
    const carol = decodeCarol(
      rawLink({ ...sample, ch: ["cat", "cat", "elf", "santa", "angel", "star", "nope"] }),
    );
    assert.deepEqual(carol?.ch, ["cat", "elf", "santa", "angel"]);
  });

  it("caps text by characters", () => {
    const carol = decodeCarol(rawLink({ ...sample, f: "x".repeat(99), m: "🎄".repeat(500) }));
    assert.equal(carol?.f.length, LIMITS.name);
    assert.equal(Array.from(carol?.m ?? "").length, LIMITS.message);
  });

  it("drops an unsafe pamasko link but keeps the carol", () => {
    const carol = decodeCarol(rawLink({ ...sample, p: "javascript:alert(1)" }));
    assert.ok(carol);
    assert.equal(carol.p, undefined);
  });
});

describe("cleanPamaskoLink", () => {
  it("accepts https links", () => {
    assert.equal(cleanPamaskoLink(" https://paypal.me/jan "), "https://paypal.me/jan");
  });
  for (const bad of [
    "http://example.com",
    "javascript:alert(1)",
    "data:text/html,hi",
    "https://user:pass@example.com",
    "https://localhost/pay",
    "example.com/pay",
    "",
    42,
  ]) {
    it(`rejects ${JSON.stringify(bad)}`, () => assert.equal(cleanPamaskoLink(bad), undefined));
  }
});

describe("text cleaning", () => {
  it("collapses whitespace in names", () => {
    assert.equal(cleanName("  Tita \n\t Baby  "), "Tita Baby");
  });

  it("strips control and bidi-override characters", () => {
    assert.equal(cleanName("Jan‮evil\u0007"), "Janevil");
  });

  it("keeps single line breaks in messages but squeezes long gaps", () => {
    assert.equal(cleanMessage("Hi!\r\n\n\n\nMerry   Christmas "), "Hi!\n\nMerry Christmas");
  });

  it("ignores non-strings", () => {
    assert.equal(cleanName({}), "");
    assert.equal(cleanMessage(null), "");
  });
});
