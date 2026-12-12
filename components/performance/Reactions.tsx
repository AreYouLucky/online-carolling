"use client";

type Props = {
  onCandy: (button: HTMLElement) => void;
  onThanks: () => void;
  onConfetti: () => void;
  candies: number;
};

/** Little ways to cheer the carolers on. Purely for fun: nothing is sent anywhere. */
export function Reactions({ onCandy, onThanks, onConfetti, candies }: Props) {
  return (
    <div>
      <div role="group" aria-label="Cheer the carolers on" className="flex flex-wrap justify-center gap-2">
        <button type="button" onClick={(e) => onCandy(e.currentTarget)} className="btn-soft">
          <span aria-hidden="true">🍬</span> Give candy
        </button>
        <button type="button" onClick={onThanks} className="btn-soft">
          <span aria-hidden="true">🙏</span> Salamat!
        </button>
        <button type="button" onClick={onConfetti} className="btn-soft">
          <span aria-hidden="true">🎉</span> Confetti
        </button>
      </div>
      <p aria-live="polite" className="mt-2 min-h-5 text-sm text-ink-soft">
        {candies > 0 ? `The carolers got ${candies} ${candies === 1 ? "candy" : "candies"}! 🍬` : ""}
      </p>
    </div>
  );
}
