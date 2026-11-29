import type { APIRoute, GetStaticPaths } from "astro";
import { generateHomeOgImage } from "@lib/og";
import { locales, type Locale } from "@lib/i18n";

export const getStaticPaths = (() =>
  locales.map((lang) => ({
    params: { lang },
    props: { lang },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute<{ lang: Locale }> = async ({ props }) => {
  const image = await generateHomeOgImage(props.lang);

  return new Response(new Uint8Array(image), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
};
