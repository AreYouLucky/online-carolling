"use client";

type Props = {
  onCandy: (button: HTMLElement) => void;
  onThanks: () => void;
  onConfetti: () => void;
  onMagic: () => void;
  onDance: () => void;
  candies: number;
};

/** A little bounce on the tapped icon. Skipped when the device asks for less motion. */
function bounce(button: HTMLElement) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  button
    .querySelector(".cheer-icon")
    ?.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(1.32) rotate(-12deg)" },
        { transform: "scale(0.94) rotate(6deg)" },
        { transform: "scale(1)" },
      ],
      { duration: 480, easing: "cubic-bezier(.34,1.6,.5,1)" },
    );
}

/** The cheer bar: little ways to cheer the carolers on. Purely for fun: nothing is sent anywhere. */
export function Reactions({ onCandy, onThanks, onConfetti, onMagic, onDance, candies }: Props) {
  const actions = [
    {
      key: "candy",
      emoji: "🍬",
      label: "Candy",
      title: "Give the carolers candy",
      colour: "#ff7aa8",
      run: onCandy,
    },
    { key: "thanks", emoji: "🙏", label: "Salamat", title: "Say salamat", colour: "#7cc8ff", run: onThanks },
    {
      key: "confetti",
      emoji: "🎉",
      label: "Confetti",
      title: "Throw confetti",
      colour: "#ffd36b",
      run: onConfetti,
    },
    {
      key: "dance",
      emoji: "💃",
      label: "Dance",
      title: "Ask them to dance",
      colour: "#b48bff",
      run: onDance,
    },
    {
      key: "magic",
      emoji: "✨",
      label: "Magic",
      title: "Magic trick: a new scene",
      colour: "#5fe0c8",
      run: onMagic,
    },
  ] as const;

  return (
    <div className="flex flex-col items-center">
      <p className="cheer-heading">Cheer them on</p>
      <div role="group" aria-label="Cheer the carolers on" className="cheer-bar">
        {actions.map((a) => (
          <button
            key={a.key}
            type="button"
            title={a.title}
            onClick={(e) => {
              const button = e.currentTarget;
              bounce(button);
              a.run(button);
            }}
            className="cheer"
            style={{ "--c": a.colour } as React.CSSProperties}
          >
            <span className="cheer-icon">
              <span aria-hidden="true">{a.emoji}</span>
              {a.key === "candy" && candies > 0 ? (
                <span aria-hidden="true" className="cheer-count">
                  {candies}
                </span>
              ) : null}
            </span>
            <span className="cheer-label">{a.label}</span>
            <span className="sr-only">: {a.title}</span>
          </button>
        ))}
      </div>
      <p aria-live="polite" className="mt-2 min-h-5 text-sm text-ink-soft">
        {candies > 0 ? `The carolers got ${candies} ${candies === 1 ? "candy" : "candies"}! 🍬` : ""}
      </p>
    </div>
  );
}
