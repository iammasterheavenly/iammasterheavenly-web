import { useEffect, useMemo, useState } from "react";
import { PAGE_META } from "../lib/pageMeta.js";
import { trackFeature } from "../lib/analytics.js";
import { COMPETENCIES, EDUCATION, EXPERIENCE, PROFILE, PROJECTS, REFERENCES, SKILLS, SPOKEN, SUMMARY, SUMMARY_OPS } from "../data/cv.js";

const FILTERS = [
  { key: "all", label: "All Experience" },
  { key: "tech", label: "Tech & Software" },
  { key: "ops", label: "Operations & Admin" },
];

function Section({ id, title, children, aside }) {
  return (
    <section id={id} className="cv-section scroll-mt-24 border-t border-edge/60 py-8 print:border-zinc-300 print:py-3">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3 print:mb-2">
        <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-gold print:text-black">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

function Icon({ d }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const ICONS = {
  mail: "M4 4h16v16H4z M4 6l8 7 8-7",
  phone: "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z",
  pin: "M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11z M12 10.5a1.5 1.5 0 1 0 0-.01",
  link: "M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1 M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1",
  print: "M6 9V2h12v7 M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2 M6 14h12v8H6z",
  chevron: "M6 9l6 6 6-6",
  code: "M8 6l-6 6 6 6 M16 6l6 6-6 6",
};

/** Interactive CV — /cv. Prints/saves to PDF on A4 via the print styles in index.css. */
export default function CvPage() {
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState(() => new Set([0, 1]));
  const [skill, setSkill] = useState(null);

  useEffect(() => {
    const prev = document.title;
    document.title = PAGE_META["/cv"].title;
    return () => { document.title = prev; };
  }, []);

  const counts = useMemo(() => ({
    all: EXPERIENCE.length,
    tech: EXPERIENCE.filter((e) => e.tracks.includes("tech")).length,
    ops: EXPERIENCE.filter((e) => e.tracks.includes("ops")).length,
  }), []);

  const allOpen = open.size === EXPERIENCE.length;
  const toggle = (i) => setOpen((s) => { const n = new Set(s); n.has(i) ? n.delete(i) : n.add(i); return n; });
  const matches = (p) => !skill || p.skills.includes(skill);
  const usedBy = (s) => PROJECTS.filter((p) => p.skills.includes(s)).length;

  return (
    <div className="cv-page mx-auto max-w-4xl px-4 py-10 sm:px-6 print:max-w-none print:p-0">
      {/* Header */}
      <header className="rounded-2xl border border-edge bg-panel/90 p-6 sm:p-8 print:rounded-none print:border-0 print:bg-transparent print:p-0">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold print:hidden">Curriculum Vitae</p>
            <h1 className="mt-2 text-3xl font-extrabold text-white sm:text-4xl print:mt-0 print:text-[26pt] print:text-black">
              {PROFILE.name}
            </h1>
            <p className="mt-1 text-sm text-zinc-400 print:text-zinc-700">Goes by <span className="font-semibold text-zinc-200 print:text-black">{PROFILE.goesBy}</span></p>
            <p className="mt-3 text-lg font-semibold text-gold print:mt-1 print:text-[12pt] print:text-black">{PROFILE.title}</p>
            <p className="text-sm text-zinc-300 print:text-zinc-800">{PROFILE.company}</p>
          </div>
          <div className="flex gap-2 print:hidden">
            <button
              type="button"
              onClick={() => { trackFeature("cv_print"); window.print(); }}
              className="inline-flex items-center gap-2 rounded-lg bg-gold px-4 py-2.5 text-sm font-bold text-ink transition hover:bg-gold-dim focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
            >
              <Icon d={ICONS.print} /> Download / Print CV
            </button>
          </div>
        </div>

        <ul className="mt-6 grid gap-2 text-sm sm:grid-cols-2 print:mt-3 print:grid-cols-2 print:gap-1 print:text-[9.5pt]">
          <li><a href={`mailto:${PROFILE.email}`} className="inline-flex items-center gap-2 text-zinc-300 hover:text-gold print:text-black"><Icon d={ICONS.mail} />{PROFILE.email}</a></li>
          <li><a href={PROFILE.phoneHref} className="inline-flex items-center gap-2 text-zinc-300 hover:text-gold print:text-black"><Icon d={ICONS.phone} />{PROFILE.phone}</a></li>
          <li><a href={PROFILE.linkedinHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-zinc-300 hover:text-gold print:text-black"><Icon d={ICONS.link} />{PROFILE.linkedin}</a></li>
          <li><a href={PROFILE.githubHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-zinc-300 hover:text-gold print:text-black"><Icon d={ICONS.code} />{PROFILE.github}</a></li>
          <li className="inline-flex items-center gap-2 text-zinc-300 print:text-black"><Icon d={ICONS.pin} />{PROFILE.location}</li>
          <li className="sm:col-span-2 print:col-span-2"><a href="https://iammasterheavenly.co.za/#hire" className="inline-flex items-center gap-2 text-zinc-300 hover:text-gold print:text-black"><Icon d={ICONS.link} />Portfolio &amp; case studies: iammasterheavenly.co.za</a></li>
        </ul>
      </header>

      <Section id="summary" title="Professional Summary">
        <p className="leading-relaxed text-zinc-300 print:text-[10pt] print:leading-snug print:text-black">
          {filter === "ops" ? SUMMARY_OPS : SUMMARY}
        </p>
        {filter !== "ops" && (
          <p className="mt-3 text-xs text-zinc-500 print:hidden">
            Applying for reception or admin roles? Switch the experience filter to{" "}
            <button type="button" onClick={() => setFilter("ops")} className="font-semibold text-gold hover:underline">Operations &amp; Admin</button>{" "}
            for the admin-focused summary and competencies.
          </p>
        )}
      </Section>

      {filter !== "tech" && (
        <Section id="competencies" title="Core Competencies — Reception & Administration">
          <dl className="grid gap-3 sm:grid-cols-2 print:block print:space-y-1">
            {COMPETENCIES.map((c) => (
              <div key={c.title} className="cv-avoid-break rounded-xl border border-edge bg-panel/80 p-4 print:rounded-none print:border-0 print:bg-transparent print:p-0">
                <dt className="font-semibold text-white print:inline print:text-[9.5pt] print:text-black">{c.title}<span className="hidden print:inline">: </span></dt>
                <dd className="mt-1 text-sm leading-relaxed text-zinc-400 print:inline print:text-[9.5pt] print:text-black">{c.text}</dd>
              </div>
            ))}
          </dl>
        </Section>
      )}

      <Section
        id="experience"
        title="Work Experience"
        aside={
          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <div role="radiogroup" aria-label="Filter experience" className="flex rounded-full border border-edge bg-ink p-1">
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  role="radio"
                  aria-checked={filter === f.key}
                  onClick={() => setFilter(f.key)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    filter === f.key ? "bg-gold text-ink" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {f.label} <span className="opacity-70">({counts[f.key]})</span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setOpen(allOpen ? new Set() : new Set(EXPERIENCE.map((_, i) => i)))}
              className="rounded-full border border-edge px-3 py-1.5 text-xs text-zinc-300 hover:border-gold/60 hover:text-gold"
            >
              {allOpen ? "Collapse all" : "Expand all"}
            </button>
            {filter !== "all" && <span className="text-[11px] text-zinc-500">Printing shows this filtered view</span>}
          </div>
        }
      >
        <ol className="space-y-3 print:space-y-2">
          {EXPERIENCE.map((job, i) => {
            const shown = filter === "all" || job.tracks.includes(filter);
            const expanded = open.has(i);
            return (
              <li key={job.role + job.org} className={`${shown ? "print:block" : "hidden"} cv-avoid-break`}>
                <article className="rounded-xl border border-edge bg-panel/80 transition hover:border-gold/40 print:rounded-none print:border-0 print:bg-transparent">
                  <button
                    type="button"
                    onClick={() => toggle(i)}
                    aria-expanded={expanded}
                    className="flex w-full items-start justify-between gap-3 p-4 text-left print:p-0"
                  >
                    <span>
                      <span className="block font-bold text-white print:text-[10.5pt] print:text-black">{job.role}</span>
                      <span className="block text-sm text-zinc-400 print:text-[9.5pt] print:text-zinc-800">
                        {job.org}{job.dates && <> · <span className="text-gold/90 print:text-zinc-800">{job.dates}</span></>}
                      </span>
                      <span className="mt-2 flex gap-1.5 print:hidden">
                        {job.tracks.map((t) => (
                          <span key={t} className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                            t === "tech" ? "bg-violet/15 text-violet-300" : "bg-emerald-500/15 text-emerald-300"
                          }`}>{t === "tech" ? "Tech & Software" : "Operations & Admin"}</span>
                        ))}
                      </span>
                    </span>
                    <span className={`mt-1 text-zinc-500 transition print:hidden ${expanded ? "rotate-180 text-gold" : ""}`}><Icon d={ICONS.chevron} /></span>
                  </button>
                  {job.orgHref && (
                    <a href={job.orgHref} target="_blank" rel="noopener noreferrer"
                      className="-mt-2 mb-3 ml-4 inline-block text-xs text-gold hover:underline print:m-0 print:text-[9pt] print:text-zinc-700">
                      {job.orgHref.replace(/^https?:\/\//, "").replace(/\/$/, "")} ↗
                    </a>
                  )}
                  <ul className={`${expanded ? "" : "hidden"} list-disc space-y-1.5 px-4 pb-4 pl-9 text-sm leading-relaxed text-zinc-300 print:block print:space-y-0.5 print:px-0 print:pb-0 print:pl-5 print:pt-1 print:text-[9.5pt] print:leading-snug print:text-black`}>
                    {job.points.map((p) => <li key={p}>{p}</li>)}
                  </ul>
                </article>
              </li>
            );
          })}
        </ol>
      </Section>

      <Section
        id="projects"
        title="Key Technical Projects"
        aside={skill && (
          <button type="button" onClick={() => setSkill(null)} className="rounded-full border border-gold/60 px-3 py-1 text-xs text-gold print:hidden">
            Showing projects using {skill} · Clear ✕
          </button>
        )}
      >
        <div className="grid gap-3 sm:grid-cols-2 print:block print:space-y-1.5">
          {PROJECTS.map((p) => (
            <article
              key={p.name}
              className={`cv-avoid-break rounded-xl border p-4 transition ${
                matches(p) ? "border-edge bg-panel/80" : "border-edge/40 bg-panel/30 opacity-35"
              } ${skill && matches(p) ? "border-gold/70 ring-1 ring-gold/30" : ""} print:rounded-none print:border-0 print:bg-transparent print:p-0 print:opacity-100 print:ring-0`}
            >
              <h3 className="font-bold text-white print:inline print:text-[10pt] print:text-black">{p.name}</h3>
              <span className="hidden print:inline print:text-[9.5pt] print:text-black"> — </span>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-400 print:inline print:text-[9.5pt] print:text-black">{p.blurb}</p>
              {p.status && (
                <p className="mt-2 w-fit rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300 print:hidden">{p.status}</p>
              )}
              {p.link && (
                <a href={p.link.href} target={p.link.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer"
                  className="mt-3 inline-block text-sm font-semibold text-gold hover:underline print:hidden">
                  {p.link.label} →
                </a>
              )}
            </article>
          ))}
        </div>
        <p className="mt-4 text-sm text-zinc-400 print:mt-1 print:text-[9pt] print:text-black">
          Read my code: <a href={PROFILE.codeSample.href} target="_blank" rel="noopener noreferrer" className="font-semibold text-gold hover:underline print:font-normal print:text-black">{PROFILE.codeSample.label}</a>
          <span className="hidden print:inline"> — {PROFILE.codeSample.href.replace(/^https:\/\//, "")}</span>
        </p>
      </Section>

      <Section id="skills" title="Technical Skills" aside={<p className="text-xs text-zinc-500 print:hidden">Tap a skill to see the projects that use it</p>}>
        <div className="space-y-4 print:space-y-1">
          {Object.entries(SKILLS).map(([group, list]) => (
            <div key={group}>
              <h3 className="mb-2 text-sm font-semibold text-zinc-200 print:mb-0 print:inline print:text-[9.5pt] print:text-black">{group}<span className="hidden print:inline">: </span></h3>
              <div className="flex flex-wrap gap-2 print:inline print:text-[9.5pt] print:text-black">
                {list.map((s, i) => {
                  const n = usedBy(s);
                  const active = skill === s;
                  return (
                    <span key={s}>
                      <button
                        type="button"
                        onClick={() => setSkill(active ? null : s)}
                        aria-pressed={active}
                        disabled={!n}
                        title={n ? `Used in ${n} project${n > 1 ? "s" : ""}` : undefined}
                        className={`rounded-full border px-3 py-1 text-xs transition print:hidden ${
                          active ? "border-gold bg-gold text-ink"
                            : n ? "border-edge bg-ink text-zinc-300 hover:border-gold/60 hover:text-gold"
                            : "cursor-default border-edge/60 bg-ink text-zinc-400"
                        }`}
                      >
                        {s}{n > 0 && <span className={active ? "ml-1 text-ink/70" : "ml-1 text-zinc-500"}>·{n}</span>}
                      </button>
                      <span className="hidden print:inline">{s}{i < list.length - 1 ? ", " : ""}</span>
                    </span>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <div className="grid gap-x-8 sm:grid-cols-2 print:grid-cols-2">
        <Section id="education" title="Education & Certifications">
          <ul className="space-y-3 print:space-y-1">
            {EDUCATION.map((e) => (
              <li key={e.title} className="cv-avoid-break">
                <p className="font-semibold text-white print:text-[10pt] print:text-black">{e.title}</p>
                {e.org && <p className="text-sm text-gold/90 print:text-[9.5pt] print:text-zinc-800">{e.org}</p>}
                {e.detail && <p className="mt-0.5 text-xs leading-relaxed text-zinc-400 print:text-[9pt] print:text-zinc-800">{e.detail}</p>}
              </li>
            ))}
          </ul>
        </Section>
        <Section id="languages" title="Spoken Languages">
          <ul className="flex flex-wrap gap-2 print:gap-x-1 print:gap-y-0">
            {SPOKEN.map((l, i) => (
              <li key={l} className="rounded-full border border-edge bg-ink px-3 py-1 text-xs text-zinc-300 print:border-0 print:bg-transparent print:p-0 print:text-[9.5pt] print:text-black">
                {l}<span className="hidden print:inline">{i < SPOKEN.length - 1 ? "," : ""}</span>
              </li>
            ))}
          </ul>
        </Section>
      </div>

      <Section id="references" title="References">
        {REFERENCES.length ? (
          <ul className="grid gap-3 sm:grid-cols-2 print:block print:space-y-1">
            {REFERENCES.map((r) => (
              <li key={r.name} className="cv-avoid-break rounded-xl border border-edge bg-panel/80 p-4 print:rounded-none print:border-0 print:bg-transparent print:p-0">
                {r.quote && <p className="text-sm italic leading-relaxed text-zinc-300 print:text-[9.5pt] print:text-black">“{r.quote}”</p>}
                <p className="mt-2 text-sm font-semibold text-white print:mt-0 print:text-[9.5pt] print:text-black">{r.name}</p>
                <p className="text-xs text-zinc-400 print:text-[9pt] print:text-zinc-800">{[r.role, r.org].filter(Boolean).join(", ")}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-zinc-300 print:text-[9.5pt] print:text-black">Available on request.</p>
        )}
      </Section>

      <p className="mt-6 text-center text-xs text-zinc-500 print:hidden">
        <a href="/#portfolio" className="hover:text-gold">See the portfolio →</a>
      </p>
    </div>
  );
}
