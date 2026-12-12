type Props = {
  from: string;
  to: string;
  message: string;
  className?: string;
};

/** The little note that comes with a carol. Text is rendered as plain text only. */
export function LetterCard({ from, to, message, className = "" }: Props) {
  return (
    <div className={`text-left ${className}`}>
      <p className="font-extrabold">Dear {to || "friend"},</p>
      {message ? (
        <p className="mt-2 leading-relaxed break-words whitespace-pre-line">{message}</p>
      ) : null}
      <p className="mt-3 text-ink-soft">
        From <span className="font-extrabold text-ink">{from || "you"}</span>
      </p>
    </div>
  );
}
