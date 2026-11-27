import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import { unified } from "@astrojs/markdown-remark";
import { defineConfig } from "astro/config";
import remarkMermaid from "./src/plugins/remark-mermaid.mjs";

export default defineConfig({
  site: "https://hanip.dev",
  integrations: [mdx(), react()],
  markdown: {
    processor: unified({ remarkPlugins: [remarkMermaid] }),
    shikiConfig: {
      themes: {
        light: "github-light",
        dark: "github-dark",
      },
      wrap: true,
    },
  },
  output: "static",
  vite: {
    // Pre-bundle the lazily imported showcase libraries when the dev server starts, so
    // a late discovery can't invalidate them mid-session ("Outdated Optimize Dep").
    optimizeDeps: {
      include: ["three", "three/examples/jsm/geometries/RoundedBoxGeometry.js", "@mediapipe/tasks-vision"],
    },
  },
});
