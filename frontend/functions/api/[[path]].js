// Cloudflare Pages Function: same-origin proxy  https://<site>/api/*  ->  <API_ORIGIN>/api/*
//
// Why: the founder portal's session cookie must be first-party (iPhone Safari blocks third-party
// cookies), and analytics beacons work best on the same origin. This function forwards /api requests
// to the FastAPI backend on Render.
//
// POPIA: visitor IP headers added by Cloudflare are removed before the request leaves, so the API
// never sees (and cannot store) a visitor's IP address.
//
// Optional Pages environment variable: API_ORIGIN (default: the Render service below).

const DEFAULT_API_ORIGIN = "https://iammasterheavenly-api.onrender.com";
const STRIP = ["cf-connecting-ip", "x-forwarded-for", "x-real-ip", "true-client-ip", "cf-ipcountry", "cf-ray", "cf-visitor", "host"];

export async function onRequest({ request, env }) {
  const origin = (env.API_ORIGIN || DEFAULT_API_ORIGIN).replace(/\/$/, "");
  const url = new URL(request.url);
  const target = origin + url.pathname + url.search;

  const headers = new Headers(request.headers);
  for (const h of STRIP) headers.delete(h);

  const init = { method: request.method, headers, redirect: "manual" };
  if (!["GET", "HEAD"].includes(request.method)) init.body = await request.arrayBuffer();

  try {
    const res = await fetch(target, init);
    const out = new Response(res.body, res); // keeps status and headers, including Set-Cookie
    out.headers.set("Cache-Control", url.pathname.startsWith("/api/founder") ? "no-store" : out.headers.get("Cache-Control") || "no-store");
    return out;
  } catch {
    return new Response(JSON.stringify({ detail: "API unavailable — it may be waking up, try again in a minute." }), {
      status: 502,
      headers: { "Content-Type": "application/json" },
    });
  }
}
