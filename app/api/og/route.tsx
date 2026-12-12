/**
 * Link-preview image: GET /api/og?d=<carol>  (1200×630 PNG)
 *
 * Shows "{from} is caroling you!" with the sender's choir in their theme.
 * Without a valid `d` it shows a general card for the site. The picture only
 * depends on the URL, so CDNs can cache it for a long time.
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SantaHat } from "@/components/SantaHat";
import { getCarol } from "@/lib/carols";
import { getCharacter, type Character } from "@/lib/characters";
import { decodeCarol } from "@/lib/payload";
import { getTheme } from "@/lib/themes";

const WIDTH = 1200;
const HEIGHT = 630;
const SINGER = 200;
const SITE_CHOIR = ["santa", "penguin", "cat", "polarbear"];

// Read once per server instance. Files are bundled via outputFileTracingIncludes.
const font = readFile(join(process.cwd(), "assets/fonts/BagelFatOne-Latin.ttf"));
const sprites = new Map<string, Promise<string>>();

function sprite(src: string) {
  let data = sprites.get(src);
  if (!data) {
    data = readFile(join(process.cwd(), "public", src)).then(
      (buf) => `data:image/png;base64,${buf.toString("base64")}`,
    );
    sprites.set(src, data);
  }
  return data;
}

function Singer({ character, src }: { character: Character; src: string }) {
  const hat = character.hat;
  const hatWidth = hat ? (SINGER * hat.width) / 100 : 0;
  return (
    <div style={{ display: "flex", position: "relative", width: SINGER, height: SINGER }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- Satori renders plain <img> */}
      <img src={src} width={SINGER} height={SINGER} alt="" />
      {hat ? (
        <SantaHat
          style={{
            position: "absolute",
            width: hatWidth,
            height: hatWidth * 0.9,
            left: (SINGER * hat.x) / 100 - hatWidth / 2,
            top: (SINGER * hat.y) / 100,
            transform: `rotate(${hat.rotate}deg)`,
          }}
        />
      ) : null}
    </div>
  );
}

export async function GET(request: Request) {
  const carol = decodeCarol(new URL(request.url).searchParams.get("d"));
  const theme = getTheme(carol?.t ?? "candy");
  const song = carol ? getCarol(carol.s) : undefined;
  const singers = (carol?.ch ?? SITE_CHOIR)
    .map(getCharacter)
    .filter((c): c is Character => c !== undefined);

  const kicker = carol ? "Knock knock! 🚪" : "Online Carolling 🎄";
  const title = carol ? `${carol.f} is caroling you!` : "Send a singing Christmas carol";
  const subtitle = carol
    ? `Open the door to hear ${song?.title ?? "a carol"} 🎶`
    : "Pick cute carolers and a song, then share the link 🎶";
  const titleSize = title.length > 34 ? 62 : title.length > 26 ? 74 : 86;
  const bulbs = [theme.swatch, "#f2b632", theme.accent];
  // On the dark theme a tinted spotlight turns muddy; a faint white glow reads better.
  const spot = theme.id === "parol" ? "#ffffff" : theme.swatch;

  try {
    const [fontData, images] = await Promise.all([font, Promise.all(singers.map((c) => sprite(c.src)))]);

    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            position: "relative",
            background: theme.paper,
            fontFamily: "Bagel",
            color: theme.ink,
          }}
        >
          {/* spotlight behind the choir: flat colours keep the PNG small */}
          <div
            style={{
              display: "flex",
              position: "absolute",
              left: (WIDTH - 1240) / 2,
              bottom: -330,
              width: 1240,
              height: 700,
              borderRadius: "50%",
              background: `${spot}${theme.id === "parol" ? "10" : "24"}`,
            }}
          />
          <div
            style={{
              display: "flex",
              position: "absolute",
              left: (WIDTH - 900) / 2,
              bottom: -250,
              width: 900,
              height: 520,
              borderRadius: "50%",
              background: `${spot}${theme.id === "parol" ? "12" : "26"}`,
            }}
          />

          {/* string lights */}
          <div
            style={{
              display: "flex",
              position: "absolute",
              top: 0,
              left: 0,
              width: WIDTH,
              justifyContent: "space-around",
              paddingTop: 6,
            }}
          >
            {Array.from({ length: 15 }, (_, i) => (
              <div
                key={i}
                style={{
                  width: 22,
                  height: 32,
                  borderRadius: 999,
                  marginTop: i % 2 ? 4 : 16,
                  background: bulbs[i % bulbs.length],
                }}
              />
            ))}
          </div>

          <div style={{ display: "flex", fontSize: 34, marginTop: 70, opacity: 0.75 }}>{kicker}</div>
          <div
            style={{
              display: "flex",
              fontSize: titleSize,
              lineHeight: 1.05,
              marginTop: 6,
              maxWidth: 1080,
              textAlign: "center",
              justifyContent: "center",
              textShadow: `5px 6px 0 ${theme.swatch}`,
            }}
          >
            {title}
          </div>
          <div style={{ display: "flex", fontSize: 30, marginTop: 18, opacity: 0.8 }}>{subtitle}</div>

          <div
            style={{
              display: "flex",
              position: "absolute",
              bottom: 8,
              width: 880,
              height: 40,
              borderRadius: 999,
              background: `${spot}${theme.id === "parol" ? "1c" : "33"}`,
            }}
          />
          {/* the choir on a little stage */}
          <div
            style={{
              display: "flex",
              position: "absolute",
              bottom: 22,
              alignItems: "flex-end",
              gap: 26,
            }}
          >
            {singers.map((c, i) => (
              <Singer key={c.id} character={c} src={images[i]} />
            ))}
          </div>
        </div>
      ),
      {
        width: WIDTH,
        height: HEIGHT,
        emoji: "twemoji",
        fonts: [{ name: "Bagel", data: fontData, weight: 400, style: "normal" }],
        headers: { "Cache-Control": "public, max-age=86400, s-maxage=604800" },
      },
    );
  } catch (error) {
    console.error("OG image failed", error);
    return new Response("Could not make the preview image", { status: 500 });
  }
}
