/**
 * The carolers. Artwork: Microsoft Fluent Emoji 3D (MIT), see CREDITS.md.
 *
 * `part` is the voice the character sings with (the synth uses it to pick an
 * octave and a tone). `anim` is the character's own way of moving.
 * `hat` places a Santa hat on characters that don't have one, in % of the
 * character box: x = hat centre, y = hat top, width, rotate in degrees.
 */

export type VoicePart = "soprano" | "alto" | "tenor" | "bass";

export type CharacterAnim =
  | "sway"
  | "bob"
  | "wobble"
  | "hop"
  | "waddle"
  | "squish"
  | "bounce"
  | "float"
  | "tilt"
  | "twinkle";

export type HatPlacement = { x: number; y: number; width: number; rotate: number };

export type Character = {
  id: string;
  name: string;
  src: string;
  part: VoicePart;
  anim: CharacterAnim;
  hat?: HatPlacement;
};

export const CHARACTERS = [
  { id: "santa", name: "Santa", src: "/characters/santa.png", part: "bass", anim: "sway" },
  { id: "mrsclaus", name: "Mrs. Claus", src: "/characters/mrsclaus.png", part: "alto", anim: "bob" },
  { id: "snowman", name: "Snowman", src: "/characters/snowman.png", part: "bass", anim: "wobble" },
  { id: "reindeer", name: "Reindeer", src: "/characters/reindeer.png", part: "tenor", anim: "hop" },
  {
    id: "penguin",
    name: "Penguin",
    src: "/characters/penguin.png",
    part: "soprano",
    anim: "waddle",
    hat: { x: 56, y: -14, width: 46, rotate: 14 },
  },
  {
    id: "polarbear",
    name: "Polar Bear",
    src: "/characters/polarbear.png",
    part: "bass",
    anim: "squish",
    hat: { x: 56, y: -6, width: 46, rotate: 12 },
  },
  {
    id: "elf",
    name: "Elf",
    src: "/characters/elf.png",
    part: "tenor",
    anim: "bounce",
    hat: { x: 54, y: -16, width: 48, rotate: 10 },
  },
  { id: "angel", name: "Angel", src: "/characters/angel.png", part: "soprano", anim: "float" },
  {
    id: "cat",
    name: "Cat",
    src: "/characters/cat.png",
    part: "soprano",
    anim: "tilt",
    hat: { x: 50, y: -10, width: 44, rotate: -8 },
  },
  { id: "star", name: "Parol Star", src: "/characters/star.png", part: "alto", anim: "twinkle" },
  {
    id: "teddybear",
    name: "Teddy Bear",
    src: "/characters/teddybear.png",
    part: "alto",
    anim: "bob",
    hat: { x: 54, y: -8, width: 44, rotate: 12 },
  },
  {
    id: "fox",
    name: "Fox",
    src: "/characters/fox.png",
    part: "tenor",
    anim: "tilt",
    hat: { x: 52, y: -6, width: 44, rotate: 10 },
  },
  {
    id: "bunny",
    name: "Bunny",
    src: "/characters/bunny.png",
    part: "soprano",
    anim: "hop",
    hat: { x: 50, y: 4, width: 40, rotate: -6 },
  },
  {
    id: "panda",
    name: "Panda",
    src: "/characters/panda.png",
    part: "bass",
    anim: "squish",
    hat: { x: 54, y: -6, width: 46, rotate: 12 },
  },
  {
    id: "owl",
    name: "Owl",
    src: "/characters/owl.png",
    part: "tenor",
    anim: "wobble",
    hat: { x: 56, y: -17, width: 40, rotate: 14 },
  },
] as const satisfies readonly Character[];

export type CharacterId = (typeof CHARACTERS)[number]["id"];

export const MAX_CHOIR = 4;
export const DEFAULT_CHOIR: CharacterId[] = ["santa", "penguin", "cat"];

const BY_ID = new Map<string, Character>(CHARACTERS.map((c) => [c.id, c]));

export function getCharacter(id: string): Character | undefined {
  return BY_ID.get(id);
}

export function isCharacterId(value: unknown): value is CharacterId {
  return typeof value === "string" && BY_ID.has(value);
}
