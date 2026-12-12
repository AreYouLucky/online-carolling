import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { CarolBuilder } from "@/components/builder/CarolBuilder";

export const metadata: Metadata = pageMetadata({
  title: "Make a carol",
  description:
    "Pick your carolers, a colour and a Christmas song, then send the link. Free, no app and no sign-up.",
  path: "/create",
});

export default function CreatePage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 pt-10 pb-16 sm:px-8">
      <h1 className="font-display text-4xl sm:text-5xl">Make a carol</h1>
      <p className="mt-3 max-w-xl text-lg text-ink-soft">
        Four quick steps, then send the link to someone you love.
      </p>

      {/* The builder restores your saved draft, so it renders in the browser only. */}
      <Suspense
        fallback={<p className="mt-12 min-h-[60vh] text-ink-soft">Warming up the choir…</p>}
      >
        <CarolBuilder />
      </Suspense>
    </main>
  );
}
