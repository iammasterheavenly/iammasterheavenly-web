// Loads the Founder page content straight from folders, so Master can add content
// without touching code (both folders are inside the Obsidian vault):
//
//   src/content/founder/photos/   → gallery. Any .jpg/.jpeg/.png/.webp. The file name becomes the
//                                    caption, e.g. "2026-11-25 BACF conference.jpg" → "BACF conference",
//                                    dated 25 Nov 2026. Newest first.
//   src/content/vlog/*.md          → vlog posts (Markdown notes). Files starting with "_" are ignored.
//                                    Front matter: title, date (YYYY-MM-DD), category (Life | God | IT),
//                                    video (YouTube or TikTok link, optional), summary (optional),
//                                    draft: true (hide it).
import { marked } from "marked";

const photoFiles = import.meta.glob("../content/founder/photos/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}", {
  eager: true,
  query: "?url",
  import: "default",
});

const vlogFiles = import.meta.glob("../content/vlog/*.md", { eager: true, query: "?raw", import: "default" });

const DATE_PREFIX = /^(\d{4}-\d{2}-\d{2})[\s_-]*/;

const tidy = (s) => s.replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();

const ALL_PHOTOS = Object.entries(photoFiles)
  .map(([path, url]) => {
    const file = path.split("/").pop().replace(/\.[^.]+$/, "");
    const date = file.match(DATE_PREFIX)?.[1] ?? null;
    return { url, date, file: file.toLowerCase(), caption: tidy(file.replace(DATE_PREFIX, "")) || "Master" };
  })
  .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));

// A photo named "profile.jpg" (or .png/.webp) is the round picture at the top of the page.
export const PROFILE_PHOTO = ALL_PHOTOS.find((p) => p.file === "profile") ?? ALL_PHOTOS[0] ?? null;
export const PHOTOS = ALL_PHOTOS.filter((p) => p.file !== "profile");

function parseFrontMatter(input) {
  const raw = input.replace(/^﻿/, ""); // some Windows editors add an invisible BOM
  const m = raw.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: raw };
  const data = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z_]+)\s*:\s*(.*)$/);
    if (kv) data[kv[1].toLowerCase()] = kv[2].trim().replace(/^["']|["']$/g, "");
  }
  return { data, body: m[2] };
}

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const CATEGORIES = ["Life", "God", "IT"];

export const POSTS = Object.entries(vlogFiles)
  .filter(([path]) => !path.split("/").pop().startsWith("_"))
  .map(([path, raw]) => {
    const file = path.split("/").pop().replace(/\.md$/, "");
    const { data, body } = parseFrontMatter(raw);
    const category = CATEGORIES.find((c) => c.toLowerCase() === (data.category || "").toLowerCase()) || "Life";
    const text = body.replace(/[#>*_`[\]()!-]/g, "").replace(/\s+/g, " ").trim();
    return {
      slug: slugify(data.slug || file),
      title: data.title || tidy(file.replace(DATE_PREFIX, "")),
      date: data.date || file.match(DATE_PREFIX)?.[1] || "",
      category,
      video: data.video || "",
      summary: data.summary || (text.length > 180 ? `${text.slice(0, 180)}…` : text),
      draft: String(data.draft).toLowerCase() === "true",
      html: marked.parse(body),
    };
  })
  .filter((p) => !p.draft)
  .sort((a, b) => b.date.localeCompare(a.date));

// Turn a YouTube / TikTok link into an embeddable player URL.
export function embedUrl(link) {
  if (!link) return null;
  const yt = link.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/);
  if (yt) return { kind: "youtube", src: `https://www.youtube-nocookie.com/embed/${yt[1]}` };
  const tt = link.match(/tiktok\.com\/.*\/video\/(\d+)/);
  if (tt) return { kind: "tiktok", src: `https://www.tiktok.com/embed/v2/${tt[1]}` };
  return { kind: "link", src: link };
}

export const formatDate = (iso) =>
  iso ? new Date(`${iso}T12:00:00`).toLocaleDateString("en-ZA", { day: "numeric", month: "long", year: "numeric" }) : "";
