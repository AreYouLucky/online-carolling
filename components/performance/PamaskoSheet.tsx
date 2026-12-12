"use client";

import { useId, useRef, useState } from "react";

type Qr = { size: number; path: string };

/** QR modules as one SVG path, so it stays crisp at any size. */
async function makeQr(text: string): Promise<Qr> {
  const { create } = await import("qrcode"); // loaded only when someone opens the sheet
  const { modules } = create(text, { errorCorrectionLevel: "M" });
  let path = "";
  for (let row = 0; row < modules.size; row++) {
    for (let col = 0; col < modules.size; col++) {
      if (modules.get(row, col)) path += `M${col} ${row}h1v1h-1z`;
    }
  }
  return { size: modules.size, path };
}

type Props = {
  /** Already validated https link (see cleanPamaskoLink). */
  link: string;
  from: string;
};

/** "Give pamasko" button + a sheet with a QR code and the sender's payment link. */
export function PamaskoSheet({ link, from }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [qr, setQr] = useState<Qr | null>(null);
  const [failed, setFailed] = useState(false);
  const [copied, setCopied] = useState(false);
  const titleId = useId();
  const host = new URL(link).hostname;

  function open() {
    dialog.current?.showModal();
    if (!qr && !failed) {
      makeQr(link).then(setQr, () => setFailed(true));
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked; the link is still visible below to copy by hand.
    }
  }

  return (
    <>
      <button type="button" onClick={open} className="btn-candy">
        Give pamasko 🎁
      </button>

      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="sheet"
        // Tapping the dimmed backdrop closes the sheet.
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <form method="dialog" className="flex justify-end">
          <button type="submit" className="btn-soft size-10 p-0" aria-label="Close">
            ✕
          </button>
        </form>

        <div className="-mt-4 text-center">
          <h2 id={titleId} className="font-display text-2xl text-balance">
            Give pamasko to {from}
          </h2>
          <p className="mt-1 text-ink-soft">Scan with your phone&rsquo;s camera, or open the link.</p>

          <div className="mx-auto mt-5 grid size-52 place-items-center rounded-3xl bg-white p-3 shadow-[0_10px_30px_-12px_var(--glow)]">
            {qr ? (
              <svg
                viewBox={`-4 -4 ${qr.size + 8} ${qr.size + 8}`}
                role="img"
                aria-label={`QR code for the pamasko link on ${host}`}
                shapeRendering="crispEdges"
                className="size-full"
              >
                <rect x="-4" y="-4" width={qr.size + 8} height={qr.size + 8} fill="#fff" />
                <path d={qr.path} fill="#14142b" />
              </svg>
            ) : (
              <p className="text-sm text-[#5b5b70]">{failed ? "QR code unavailable" : "Making the QR code…"}</p>
            )}
          </div>

          <p className="mt-3 text-sm break-all text-ink-soft">{link}</p>

          <div className="mt-5 grid gap-2">
            <a href={link} target="_blank" rel="noopener noreferrer nofollow" className="btn-candy">
              Open {host}
            </a>
            <button type="button" onClick={copy} className="btn-soft">
              {copied ? "Copied!" : "Copy link"}
            </button>
          </div>

          <p className="mt-5 text-sm text-ink-soft">
            Only send money to people you know. Online Carolling never sees or handles payments.
          </p>
        </div>
      </dialog>
    </>
  );
}
