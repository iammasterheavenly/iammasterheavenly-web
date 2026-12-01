import { useEffect, useState } from "react";
import { PROFILE } from "../data/cv.js";
import { COMPANY, WHATSAPP_DISPLAY, whatsappLink } from "../lib/company.js";
import { PHOTOS, PROFILE_PHOTO, POSTS, CATEGORIES, embedUrl, formatDate } from "../lib/founderContent.js";

const CATEGORY_STYLE = {
  Life: "bg-sky-500/15 text-sky-300",
  God: "bg-gold/15 text-gold",
  IT: "bg-violet/15 text-violet-300",
};

/** /founder — about Master, photo gallery and vlog. /founder/vlog/<slug> opens one post. */
export default function FounderPage({ slug }) {
  const post = slug ? POSTS.find((p) => p.slug === slug) : null;

  useEffect(() => {
    document.title = post ? `${post.title} | Master's vlog` : "Master — Founder of iammasterheavenly";
    window.scrollTo(0, 0);
  }, [post]);

  if (slug) return post ? <VlogPost post={post} /> : <NotFound />;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <About />
      <Gallery />
      <Vlog />
    </div>
  );
}

function About() {
  return (
    <section className="grid gap-8 rounded-3xl border border-gold/30 bg-gradient-to-br from-gold/10 via-panel to-violet/10 p-6 sm:p-10 lg:grid-cols-[auto_1fr] lg:items-center">
      <div className="mx-auto h-40 w-40 overflow-hidden rounded-full border-4 border-gold/60 bg-ink sm:h-48 sm:w-48">
        {PROFILE_PHOTO ? (
          <img src={PROFILE_PHOTO.url} alt="Master" className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full w-full place-items-center text-6xl font-black text-gold">M</div>
        )}
      </div>
      <div>
        <p className="text-sm font-semibold uppercase tracking-widest text-gold">Founder &amp; Director</p>
        <h1 className="mt-2 text-4xl font-black text-white sm:text-5xl">Master</h1>
        <p className="mt-1 text-zinc-400">
          {PROFILE.name} · {COMPANY.name} · Enterprise No. {COMPANY.enterpriseNo}
        </p>
        <p className="mt-5 max-w-3xl leading-relaxed text-zinc-300">
          Full-stack software and web developer, founder of iammasterheavenly, and a believer who builds with
          faith. Here I share photos from the journey and a vlog about life, God and everything IT.
        </p>
        <p className="mt-2 text-sm text-zinc-500">{PROFILE.location}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer"
            className="rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-bold text-ink transition hover:bg-emerald-400">
            WhatsApp Master · {WHATSAPP_DISPLAY}
          </a>
          <a href="/cv" className="rounded-lg border border-gold/60 px-4 py-2.5 text-sm font-semibold text-gold transition hover:bg-gold hover:text-ink">
            View CV →
          </a>
          <a href={PROFILE.linkedinHref} target="_blank" rel="noopener noreferrer"
            className="rounded-lg border border-edge px-4 py-2.5 text-sm font-semibold text-zinc-200 transition hover:border-gold/60 hover:text-gold">
            LinkedIn ↗
          </a>
        </div>
      </div>
    </section>
  );
}

function Gallery() {
  const [open, setOpen] = useState(null); // index of the photo shown full-size

  useEffect(() => {
    if (open === null) return;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((i) => (i + 1) % PHOTOS.length);
      if (e.key === "ArrowLeft") setOpen((i) => (i - 1 + PHOTOS.length) % PHOTOS.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <section id="gallery" className="mt-16 scroll-mt-24">
      <p className="text-sm font-semibold uppercase tracking-widest text-gold">Gallery</p>
      <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">Moments from the journey</h2>

      {PHOTOS.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-edge bg-panel/60 p-10 text-center text-zinc-400">
          Photos coming soon.
        </div>
      ) : (
        <div className="mt-8 columns-2 gap-4 sm:columns-3 lg:columns-4">
          {PHOTOS.map((p, i) => (
            <button key={p.url} type="button" onClick={() => setOpen(i)}
              className="group mb-4 block w-full break-inside-avoid overflow-hidden rounded-xl border border-edge bg-panel text-left">
              <img src={p.url} alt={p.caption} loading="lazy"
                className="w-full transition duration-300 group-hover:scale-[1.03]" />
              <span className="block px-3 py-2 text-xs text-zinc-400">
                {p.caption}{p.date && <span className="text-zinc-600"> · {formatDate(p.date)}</span>}
              </span>
            </button>
          ))}
        </div>
      )}

      {open !== null && PHOTOS[open] && (
        <div role="dialog" aria-modal="true" aria-label={PHOTOS[open].caption}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4" onClick={() => setOpen(null)}>
          <figure className="max-h-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <img src={PHOTOS[open].url} alt={PHOTOS[open].caption} className="max-h-[80vh] w-auto rounded-lg" />
            <figcaption className="mt-3 text-center text-sm text-zinc-300">
              {PHOTOS[open].caption}{PHOTOS[open].date && ` · ${formatDate(PHOTOS[open].date)}`}
            </figcaption>
          </figure>
          <button type="button" aria-label="Close" onClick={() => setOpen(null)}
            className="absolute right-4 top-4 rounded-full bg-white/10 px-3 py-1.5 text-xl text-white hover:bg-white/20">✕</button>
          {PHOTOS.length > 1 && (
            <>
              <button type="button" aria-label="Previous photo"
                onClick={(e) => { e.stopPropagation(); setOpen((i) => (i - 1 + PHOTOS.length) % PHOTOS.length); }}
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/10 px-3 py-2 text-2xl text-white hover:bg-white/20">‹</button>
              <button type="button" aria-label="Next photo"
                onClick={(e) => { e.stopPropagation(); setOpen((i) => (i + 1) % PHOTOS.length); }}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/10 px-3 py-2 text-2xl text-white hover:bg-white/20">›</button>
            </>
          )}
        </div>
      )}
    </section>
  );
}

function Vlog() {
  const [cat, setCat] = useState("All");
  const shown = POSTS.filter((p) => cat === "All" || p.category === cat);

  return (
    <section id="vlog" className="mt-16 scroll-mt-24">
      <p className="text-sm font-semibold uppercase tracking-widest text-gold">Vlog</p>
      <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">Life, God &amp; IT</h2>
      <p className="mt-3 max-w-2xl text-zinc-400">
        Videos and notes from Master on faith, everyday life and the world of technology.
      </p>

      <div role="tablist" aria-label="Vlog categories" className="mt-6 flex flex-wrap gap-2">
        {["All", ...CATEGORIES].map((c) => (
          <button key={c} type="button" role="tab" aria-selected={cat === c} onClick={() => setCat(c)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
              cat === c ? "bg-gold text-ink" : "border border-edge text-zinc-300 hover:border-gold/60 hover:text-gold"
            }`}>
            {c === "All" ? "All" : c === "IT" ? "IT & Tech" : c}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-edge bg-panel/60 p-10 text-center text-zinc-400">
          {POSTS.length === 0 ? "The first vlog is coming soon." : "No posts in this category yet."}
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((p) => {
            const video = embedUrl(p.video);
            const thumb = video?.kind === "youtube" ? `https://i.ytimg.com/vi/${video.src.split("/").pop()}/hqdefault.jpg` : null;
            return (
              <a key={p.slug} href={`/founder/vlog/${p.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-edge bg-panel transition hover:-translate-y-1 hover:border-gold/60">
                <div className="relative aspect-video bg-ink">
                  {thumb ? (
                    <img src={thumb} alt="" loading="lazy" className="h-full w-full object-cover" />
                  ) : (
                    <div className="grid h-full place-items-center text-4xl text-zinc-600" aria-hidden="true">
                      {p.category === "God" ? "✝" : p.category === "IT" ? "</>" : "✦"}
                    </div>
                  )}
                  {video && video.kind !== "link" && (
                    <span className="absolute inset-0 grid place-items-center">
                      <span className="grid h-12 w-12 place-items-center rounded-full bg-black/70 text-xl text-white">▶</span>
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <span className={`w-fit rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${CATEGORY_STYLE[p.category]}`}>
                    {p.category === "IT" ? "IT & Tech" : p.category}
                  </span>
                  <h3 className="mt-3 text-lg font-bold text-white group-hover:text-gold">{p.title}</h3>
                  <p className="mt-1 text-xs text-zinc-500">{formatDate(p.date)}</p>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-zinc-400">{p.summary}</p>
                </div>
              </a>
            );
          })}
        </div>
      )}
    </section>
  );
}

function VlogPost({ post }) {
  const video = embedUrl(post.video);
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <a href="/founder#vlog" className="text-sm text-gold hover:underline">← All vlog posts</a>
      <span className={`mt-6 block w-fit rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${CATEGORY_STYLE[post.category]}`}>
        {post.category === "IT" ? "IT & Tech" : post.category}
      </span>
      <h1 className="mt-3 text-3xl font-extrabold leading-tight text-white sm:text-5xl">{post.title}</h1>
      <p className="mt-2 text-sm text-zinc-500">By Master · {formatDate(post.date)}</p>

      {video && video.kind !== "link" && (
        <div className={`mt-8 overflow-hidden rounded-2xl border border-edge bg-black ${video.kind === "tiktok" ? "mx-auto aspect-[9/16] max-w-sm" : "aspect-video"}`}>
          <iframe src={video.src} title={post.title} className="h-full w-full" loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
        </div>
      )}
      {video?.kind === "link" && (
        <a href={video.src} target="_blank" rel="noopener noreferrer" className="mt-6 inline-block text-gold hover:underline">Watch the video ↗</a>
      )}

      <div className="vlog-body mt-8" dangerouslySetInnerHTML={{ __html: post.html }} />

      <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-2xl border border-gold/40 bg-panel p-6 sm:flex-row sm:items-center">
        <p className="font-semibold text-white">Thoughts on this post? Message Master.</p>
        <a href={whatsappLink(`Hi Master, I just read your vlog "${post.title}".`)} target="_blank" rel="noopener noreferrer"
          className="rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-bold text-ink transition hover:bg-emerald-400">
          WhatsApp Master
        </a>
      </div>
    </article>
  );
}

function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
      <h1 className="text-3xl font-bold text-white">Post not found</h1>
      <a href="/founder#vlog" className="mt-6 inline-block text-gold hover:underline">← Back to the vlog</a>
    </div>
  );
}
