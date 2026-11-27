import type { CollectionEntry } from "astro:content";

export const locales = ["en", "id"] as const;
export type Locale = (typeof locales)[number];

export const localeNames: Record<Locale, string> = {
  en: "English",
  id: "Bahasa Indonesia",
};

export const copy = {
  en: {
    blog: "Writing",
    description: "Notes on software, system, and the people that build them.",
    home: "Home",
    theme: "Change color theme",
    switchToLight: "Switch to light mode",
    switchToDark: "Switch to dark mode",
    primaryNavigation: "Primary navigation",
    switchLanguage: "Baca dalam Bahasa Indonesia",
    skip: "Skip to content",
    newTab: "opens in a new tab",
  },
  id: {
    blog: "Tulisan",
    description:
      "Catatan soal software, sistem, dan detail-detail di antaranya.",
    home: "Beranda",
    theme: "Ganti tema warna",
    switchToLight: "Gunakan mode terang",
    switchToDark: "Gunakan mode gelap",
    primaryNavigation: "Navigasi utama",
    switchLanguage: "Read in English",
    skip: "Lewati ke konten",
    newTab: "dibuka di tab baru",
  },
} as const;

export function isLocale(value: string | undefined): value is Locale {
  return locales.includes(value as Locale);
}

export function getPostSlug(post: CollectionEntry<"posts">): string {
  const withoutLocale = post.id.replace(
    new RegExp(`^${post.data.locale}/`),
    "",
  );
  return withoutLocale.replace(/\/index$/, "").replace(/\.(md|mdx)$/, "");
}

export function postUrl(post: CollectionEntry<"posts">): string {
  return `/${post.data.locale}/blog/${getPostSlug(post)}/`;
}

export function isVisiblePost(post: CollectionEntry<"posts">): boolean {
  return !post.data.draft && (!post.data.devOnly || import.meta.env.DEV);
}

export function formatDate(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
    dateStyle: "long",
  }).format(date);
}

export function formatMonth(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
    month: "short",
    year: "numeric",
  }).format(date);
}
