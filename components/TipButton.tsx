import { TIP_URL } from "@/lib/site";

/**
 * "Support this site" link for the people who run Online Carolling.
 * Hidden until NEXT_PUBLIC_TIP_URL is set. Not the same as a carol's pamasko
 * link, which goes to the person who sent the carol.
 */
export function TipButton({ className = "" }: { className?: string }) {
  if (!TIP_URL) return null;
  return (
    <a
      href={TIP_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`btn-soft ${className}`}
      title="Goes to the people who make Online Carolling, not the carol's sender"
    >
      <span aria-hidden="true">☕</span> Support this site
    </a>
  );
}
