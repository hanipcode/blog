import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import { createElement, type CSSProperties, type ReactNode } from "react";
import satori, { type Font } from "satori";
import sharp from "sharp";
import { identity, profileByLocale } from "@data/profile";
import { formatDate, type Locale } from "@lib/i18n";

const WIDTH = 1200;
const HEIGHT = 630;
const INSET = 88;

// Light theme tokens from src/styles/global.css. The cards mirror the page: Inter
// at 400/500, ink for names, muted for everything else, dashed name underlines.
const colors = {
  paper: "#fcfcfc",
  ink: "#171717",
  muted: "#6b6b6b",
  dash: "rgba(23, 23, 23, 0.4)",
} as const;

const require = createRequire(import.meta.url);

async function loadFont(weight: 400 | 500): Promise<Font> {
  const file = `@fontsource/inter/files/inter-latin-${weight}-normal.woff`;
  return {
    name: "Inter",
    data: await readFile(require.resolve(file)),
    weight,
    style: "normal",
  };
}

async function loadBrandMark(file: string): Promise<string> {
  // Resolved from the project root: this module is bundled into dist at build time.
  const svg = await readFile(join(process.cwd(), "public/brand", file));
  return `data:image/svg+xml;base64,${svg.toString("base64")}`;
}

let assetsPromise:
  | Promise<{ fonts: Font[]; marks: Record<string, string> }>
  | undefined;

function loadAssets() {
  assetsPromise ??= (async () => ({
    fonts: await Promise.all([loadFont(400), loadFont(500)]),
    marks: {
      Xenith: await loadBrandMark("xenith-mark.svg"),
      Supernala: await loadBrandMark("supernala-mark.svg"),
    },
  }))();
  return assetsPromise;
}

function box(style: CSSProperties, ...children: ReactNode[]) {
  return createElement("div", { style: { display: "flex", ...style } }, ...children);
}

// Native dashed borders are short and dense; the site draws longer dashes as a
// repeating background, so the card does the same. Every word gets the same bottom
// padding so underlined names sit on the same baseline as plain words.
function word(text: string, fontSize: number, underline = false) {
  const dash = Math.round(fontSize * 0.55);
  return box(
    {
      paddingBottom: Math.round(fontSize * 0.12),
      ...(underline && {
        color: colors.ink,
        backgroundImage: `linear-gradient(to right, ${colors.dash} 55%, transparent 55%)`,
        backgroundSize: `${dash}px 2px`,
        backgroundPosition: "left bottom",
        backgroundRepeat: "repeat-x",
      }),
    },
    text,
  );
}

function header(locale: Locale, fontSize: number) {
  return box(
    { justifyContent: "space-between", fontSize, lineHeight: 1.35 },
    box(
      { flexDirection: "column" },
      box({ color: colors.ink, fontWeight: 500 }, identity.name),
      box({ color: colors.muted }, profileByLocale[locale].role),
    ),
    box({ color: colors.muted }, "hanip.dev"),
  );
}

async function render(...children: ReactNode[]): Promise<Buffer> {
  const { fonts } = await loadAssets();
  const tree = box(
    {
      width: WIDTH,
      height: HEIGHT,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.paper,
      fontFamily: "Inter",
      letterSpacing: "-0.01em",
    },
    box(
      {
        // Satori sizes boxes as content-box, so the inset is taken off the size
        // rather than added as padding.
        width: WIDTH - INSET * 2,
        height: HEIGHT - INSET * 2,
        flexDirection: "column",
        justifyContent: "space-between",
      },
      ...children,
    ),
  );

  const svg = await satori(tree, { width: WIDTH, height: HEIGHT, fonts });
  return sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
}

// The landing intro, word by word so names can carry their logo mark and underline.
export async function generateHomeOgImage(locale: Locale): Promise<Buffer> {
  const { marks } = await loadAssets();
  const fontSize = 40;
  const markSize = Math.round(fontSize * 0.9);
  const parts = profileByLocale[locale].hero.introduction.split(
    /(Hanif|Xenith|Supernala)/,
  );
  const words: ReactNode[] = [];

  parts.forEach((part, index) => {
    if (index % 2 === 0) {
      // Punctuation right after a name stays glued to it, like inline text.
      const text = index > 0 ? part.replace(/^\S+/, "") : part;
      for (const plain of text.split(/\s+/).filter(Boolean)) {
        words.push(word(plain, fontSize));
      }
      return;
    }

    const trailing = parts[index + 1]?.match(/^\S+/)?.[0];
    const mark = marks[part];
    words.push(
      box(
        { alignItems: "flex-end" },
        mark
          ? createElement("img", {
              src: mark,
              width: markSize,
              height: markSize,
              style: {
                marginRight: Math.round(fontSize * 0.25),
                marginBottom: Math.round(fontSize * 0.22),
                objectFit: "contain",
              },
            })
          : null,
        word(part, fontSize, true),
        trailing ? word(trailing, fontSize) : null,
      ),
    );
  });

  return render(
    header(locale, 30),
    box(
      {
        width: WIDTH - INSET * 2,
        flexWrap: "wrap",
        alignItems: "flex-end",
        columnGap: Math.round(fontSize * 0.27),
        rowGap: Math.round(fontSize * 0.1),
        color: colors.muted,
        fontSize,
        lineHeight: 1.25,
      },
      ...words,
    ),
  );
}

interface PostOgImageOptions {
  title: string;
  description: string;
  publishedAt: Date;
  locale: Locale;
  tags: readonly string[];
}

// The post header: title in ink, description and meta muted.
export async function generatePostOgImage({
  title,
  description,
  publishedAt,
  locale,
  tags,
}: PostOgImageOptions): Promise<Buffer> {
  const titleSize = title.length > 80 ? 48 : title.length > 48 ? 58 : 68;

  return render(
    header(locale, 30),
    box(
      { flexDirection: "column" },
      box(
        {
          display: "block",
          color: colors.ink,
          fontSize: titleSize,
          fontWeight: 500,
          letterSpacing: "-0.025em",
          lineHeight: 1.12,
          lineClamp: 3,
        },
        title,
      ),
      box(
        {
          display: "block",
          marginTop: 22,
          color: colors.muted,
          fontSize: 32,
          lineHeight: 1.4,
          lineClamp: 2,
        },
        description,
      ),
      box(
        { marginTop: 34, gap: 28, color: colors.muted, fontSize: 26 },
        box({}, formatDate(publishedAt, locale)),
        tags.length > 0 ? box({}, tags.slice(0, 4).join(", ")) : null,
      ),
    ),
  );
}
