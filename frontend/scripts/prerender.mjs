// Pre-renders each public page to its own HTML file after `vite build`, so Google and link previews
// get the full page text, headings and per-page titles without running JavaScript.
//   dist/index.html        -> home page
//   dist/<page>.html       -> e.g. dist/cv.html, dist/work/bacf.html (served at /cv, /work/bacf)
//   dist/app.html          -> empty shell for every other path (founder portal, vlog posts...), see public/_redirects
// The browser then draws the live app over the pre-rendered HTML as before.
import { build } from "vite";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const ssrOut = join(root, "dist-ssr");

await build({
  root,
  logLevel: "warn",
  build: { ssr: "src/entry-server.jsx", outDir: ssrOut, emptyOutDir: true, copyPublicDir: false },
});

const { render, PAGE_META, SITE_URL, SERVICE_PATHS } = await import(pathToFileURL(join(ssrOut, "entry-server.js")).href);
if (!PAGE_META || !SERVICE_PATHS) throw new Error("prerender: page data missing from the server build");

const NOINDEX = new Set(["/verify-prep"]);
const ROUTES = ["/", "/showcase", "/privacy", "/start-project", "/cv", "/founder", "/work/eafrica-crm", "/work/fx-assistant", "/work/bacf", "/verify-prep", ...SERVICE_PATHS];

const template = await readFile(join(dist, "index.html"), "utf8");
if (!template.includes('<div id="root"></div>')) throw new Error("prerender: #root not found in dist/index.html");
await writeFile(join(dist, "app.html"), template);

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const setAttr = (html, re, value) => {
  if (!re.test(html)) throw new Error("prerender: tag not found " + re);
  return html.replace(re, (_, a, b) => a + esc(value) + b);
};

for (const path of ROUTES) {
  const meta = PAGE_META[path] || PAGE_META["/"];
  const url = SITE_URL + (path === "/" ? "/" : path);
  let html = template;
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(meta.title)}</title>`);
  html = setAttr(html, /(<meta name="description" content=")[^"]*(")/, meta.description);
  html = setAttr(html, /(<link rel="canonical" href=")[^"]*(")/, url);
  html = setAttr(html, /(<meta name="robots" content=")[^"]*(")/, NOINDEX.has(path) ? "noindex, nofollow" : "index, follow");
  html = setAttr(html, /(<meta property="og:url" content=")[^"]*(")/, url);
  html = setAttr(html, /(<meta property="og:title" content=")[^"]*(")/, meta.title);
  html = setAttr(html, /(<meta property="og:description" content=")[^"]*(")/, meta.description);
  html = setAttr(html, /(<meta property="og:image" content=")[^"]*(")/, SITE_URL + (meta.image || "/og-image.png"));
  html = setAttr(html, /(<meta name="twitter:title" content=")[^"]*(")/, meta.title);
  html = setAttr(html, /(<meta name="twitter:description" content=")[^"]*(")/, meta.description);
  html = setAttr(html, /(<meta name="twitter:image" content=")[^"]*(")/, SITE_URL + (meta.image || "/og-image.png"));
  html = html.replace('<div id="root"></div>', `<div id="root">${render(path)}</div>`);

  const file = path === "/" ? join(dist, "index.html") : join(dist, path.slice(1) + ".html");
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
  console.log(`prerendered ${path} -> ${file.slice(dist.length + 1)}`);
}

await rm(ssrOut, { recursive: true, force: true });
