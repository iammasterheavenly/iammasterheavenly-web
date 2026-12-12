// Shared by the page Functions: serve the SPA's index.html with the page's own title and preview tags.
import { SITE_URL, metaFor } from "../../src/lib/pageMeta.js";

class SetContent {
  constructor(value) { this.value = value; }
  element(el) { el.setAttribute("content", this.value); }
}

export async function servePage({ request, env }) {
  const url = new URL(request.url);
  const page = await env.ASSETS.fetch(new URL("/", url));
  const meta = metaFor(url.pathname);
  if (!meta || !page.ok) return page;

  const pageUrl = SITE_URL + (url.pathname.replace(/\/+$/, "") || "/");
  const image = SITE_URL + meta.image;
  const set = (sel, v) => [sel, new SetContent(v)];
  const rules = [
    set('meta[name="description"]', meta.description),
    set('meta[property="og:title"]', meta.title),
    set('meta[property="og:description"]', meta.description),
    set('meta[property="og:url"]', pageUrl),
    set('meta[property="og:image"]', image),
    set('meta[name="twitter:title"]', meta.title),
    set('meta[name="twitter:description"]', meta.description),
    set('meta[name="twitter:image"]', image),
  ];
  let rw = new HTMLRewriter().on("title", { element(el) { el.setInnerContent(meta.title); } });
  for (const [sel, h] of rules) rw = rw.on(sel, h);
  rw = rw.on('link[rel="canonical"]', { element(el) { el.setAttribute("href", pageUrl); } });
  return rw.transform(page);
}
