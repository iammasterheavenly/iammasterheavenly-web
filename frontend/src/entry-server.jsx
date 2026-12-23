// Server entry used only at build time: renders a page to HTML so search engines and link
// previews get the full text without running JavaScript (see scripts/prerender.mjs).
import { renderToString } from "react-dom/server";
import App from "./App.jsx";

export { PAGE_META, SITE_URL } from "./lib/pageMeta.js";
export { SERVICE_PATHS } from "./content/services.js";

export function render(path) {
  return renderToString(<App path={path} />);
}
