/**
 * Every caroler carries a little instrument, handed out by their place in the line,
 * the way a Filipino caroling group shares a tambourine, a tin-can drum and some
 * bottle-cap shakers. Each one also plays along in the synth.
 */
export const INSTRUMENTS = ["tambourine", "drum", "maracas", "bells"] as const;

export type Instrument = (typeof INSTRUMENTS)[number];

export const INSTRUMENT_NAMES: Record<Instrument, string> = {
  tambourine: "tambourine",
  drum: "tin-can drum",
  maracas: "maracas",
  bells: "jingle bells",
};

/** The instrument for the caroler at `slot` (0-based) in the line. */
export function instrumentAt(slot: number): Instrument {
  return INSTRUMENTS[slot % INSTRUMENTS.length];
}

/** The band for a choir of `size` singers. */
export function bandFor(size: number): Instrument[] {
  return Array.from({ length: size }, (_, i) => instrumentAt(i));
}
