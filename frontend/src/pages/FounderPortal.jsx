import { useCallback, useEffect, useMemo, useState } from "react";

// Private founder portal (/founder-portal). Mobile-first: one column, big tap targets, safe-area padding.
// Auth: POST /api/founder/login sets an HttpOnly session cookie (same-origin via the Cloudflare proxy),
// so no token is ever stored in JavaScript or localStorage.

const RANGES = [
  ["7d", "7 days"],
  ["30d", "30 days"],
  ["all", "All time"],
];

async function api(path, options = {}) {
  const res = await fetch(`/api/founder${path}`, {
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    let msg = `Error ${res.status}`;
    try { msg = (await res.json()).detail || msg; } catch { /* not JSON */ }
    const err = new Error(typeof msg === "string" ? msg : "Request failed");
    err.status = res.status;
    throw err;
  }
  return res.json();
}

export default function FounderPortal() {
  const [auth, setAuth] = useState("checking"); // checking | out | in | disabled
  const loggedOut = useCallback(() => setAuth("out"), []);
  const loggedIn = useCallback(() => setAuth("in"), []);

  useEffect(() => {
    document.title = "Founder Portal | iammasterheavenly";
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    api("/me")
      .then(() => setAuth("in"))
      .catch((e) => setAuth(e.status === 503 ? "disabled" : "out"));
    return () => meta.remove();
  }, []);

  return (
    <div className="min-h-[100dvh] bg-ink pb-[max(1.5rem,env(safe-area-inset-bottom))] text-zinc-200">
      {auth === "checking" && <p className="grid min-h-[100dvh] place-items-center text-zinc-500">Loading…</p>}
      {auth === "disabled" && (
        <Centered>
          <Brand />
          <p className="mt-6 text-center text-sm text-zinc-400">
            The founder portal isn't switched on yet. Set <code className="text-gold">FOUNDER_PASSWORD</code> on the API server (Render → Environment) and redeploy.
          </p>
        </Centered>
      )}
      {auth === "out" && <Login onDone={loggedIn} />}
      {auth === "in" && <Dashboard onLogout={loggedOut} />}
    </div>
  );
}

function Centered({ children }) {
  return <div className="mx-auto flex min-h-[100dvh] max-w-sm flex-col justify-center px-5">{children}</div>;
}

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <img src="/brand/mark-dark.svg" alt="" width="44" height="44" className="h-11 w-11" />
      <div>
        <p className="font-extrabold text-white">iammasterheavenly</p>
        <p className="text-xs text-zinc-400">Founder Portal</p>
      </div>
    </div>
  );
}

function Login({ onDone }) {
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [needCode, setNeedCode] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/login", { method: "POST", body: JSON.stringify({ password, code: needCode ? code : undefined }) });
      setPassword("");
      setCode("");
      onDone();
    } catch (err) {
      if (err.message === "2FA_REQUIRED") {
        setNeedCode(true);
      } else {
        setError(err.message);
        if (needCode) setCode("");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <Centered>
      <Brand />
      <form onSubmit={submit} className="mt-8 space-y-4">
        <h1 className="text-2xl font-extrabold text-white">Welcome back, Master</h1>
        <label className="block">
          <span className="mb-2 block text-sm text-zinc-400">Password</span>
          <input type="password" autoComplete="current-password" required value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-edge bg-panel px-4 py-4 text-base text-white outline-none focus:border-gold focus:ring-2 focus:ring-gold/30" />
        </label>
        {needCode && (
          <label className="block">
            <span className="mb-2 block text-sm text-zinc-400">6-digit code from your authenticator app (or a backup code)</span>
            <input autoFocus inputMode="text" autoComplete="one-time-code" required value={code} maxLength={12}
              onChange={(e) => setCode(e.target.value.trim())} placeholder="123456"
              className="w-full rounded-xl border border-edge bg-panel px-4 py-4 text-center text-2xl tracking-[0.3em] text-white outline-none focus:border-gold focus:ring-2 focus:ring-gold/30" />
          </label>
        )}
        {error && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300" role="alert">{error}</p>}
        <button type="submit" disabled={busy || !password || (needCode && code.length < 6)}
          className="w-full rounded-xl bg-gold py-4 text-base font-bold text-ink transition active:scale-[0.99] disabled:opacity-50">
          {busy ? "Signing in…" : needCode ? "Verify & sign in" : "Sign in"}
        </button>
        <p className="text-center text-xs text-zinc-500">Private area · sessions last 12 hours</p>
      </form>
    </Centered>
  );
}

function Dashboard({ onLogout }) {
  const [range, setRange] = useState("30d");
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(""); // which download is running

  const load = useCallback(() => {
    setError("");
    api(`/stats?range=${range}`)
      .then(setStats)
      .catch((e) => (e.status === 401 ? onLogout() : setError(e.message)));
  }, [range, onLogout]);

  useEffect(load, [load]);

  const logout = async () => {
    try { await api("/logout", { method: "POST" }); } finally { onLogout(); }
  };

  const run = async (name, fn) => {
    setBusy(name);
    try { await fn(); } catch (e) { setError(`Download failed: ${e.message}`); } finally { setBusy(""); }
  };

  const k = stats?.kpis;
  return (
    <div className="mx-auto max-w-md px-4 pt-[max(1rem,env(safe-area-inset-top))]">
      <header className="sticky top-0 z-10 -mx-4 flex items-center justify-between border-b border-edge/60 bg-ink/95 px-4 py-3 backdrop-blur">
        <Brand />
        <button type="button" onClick={logout} className="rounded-lg border border-edge px-3 py-2 text-sm text-zinc-300 active:bg-panel">
          Log out
        </button>
      </header>

      <div role="radiogroup" aria-label="Date range" className="mt-4 grid grid-cols-3 rounded-xl border border-edge bg-panel p-1">
        {RANGES.map(([id, label]) => (
          <button key={id} type="button" role="radio" aria-checked={range === id} onClick={() => setRange(id)}
            className={`rounded-lg py-2.5 text-sm font-semibold transition ${range === id ? "bg-gold text-ink" : "text-zinc-400"}`}>
            {label}
          </button>
        ))}
      </div>

      {error && <p className="mt-4 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300" role="alert">{error}</p>}
      {!stats && !error && <p className="py-16 text-center text-zinc-500">Loading statistics…</p>}

      {stats && (
        <>
          {stats.database === "temporary" && (
            <p className="mt-4 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs leading-snug text-amber-200">
              ⚠ Temporary database: stats reset when the server restarts. Set <code>DATABASE_URL</code> (PostgreSQL) on Render and run scripts/sync_db.py.
            </p>
          )}
          <section className="mt-4 grid grid-cols-2 gap-3" aria-label="Key metrics">
            <Kpi label="Total website visits" value={k.total_visits.toLocaleString("en-ZA")} sub={`${k.unique_visitors.toLocaleString("en-ZA")} unique visitors`} />
            <Kpi label="Calculator runs" value={k.calculator_runs.toLocaleString("en-ZA")} sub="Fuel & Distance Calculator" />
            <Kpi label="Activation rate" value={`${k.activation_rate}%`} sub={`${k.activated_visitors} visitors ran a calculation`} />
            <Kpi label="Top-Up · Older-vehicle" value={`${k.topup_usage}% · ${k.older_vehicle_usage}%`} sub={`Mid-Trip ${k.mid_trip_usage}% of runs`} small />
          </section>

          <Card title="Apps & features" action={<span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">● {k.active_now} active now · {k.active_24h} today</span>}>
            <AppsTable apps={stats.apps.filter((a) => !a.id.startsWith("uc_"))} />
          </Card>

          {stats.ultimate_connect && <UltimateConnectCard uc={stats.ultimate_connect} />}

          <Card title="Recent activity">
            {stats.recent.length ? (
              <ul className="divide-y divide-edge/60 text-sm">
                {stats.recent.map((r, i) => (
                  <li key={i} className="flex items-center justify-between gap-3 py-2">
                    <span className="truncate text-zinc-300">{r.label}</span>
                    <span className="shrink-0 text-xs text-zinc-500">{timeAgo(r.at)}</span>
                  </li>
                ))}
              </ul>
            ) : <p className="text-sm text-zinc-500">No activity yet.</p>}
          </Card>

          <Card title="Usage trend">
            <TrendChart data={stats.daily} />
          </Card>

          <Card title="How people use the calculator">
            <Bars title="Vehicle condition" data={stats.breakdown.vehicle_condition}
              labels={{ modern: "Modern", older: "Older 10+ yrs", worn: "High mileage" }} />
            <Bars title="Driving environment" data={stats.breakdown.driving_environment}
              labels={{ highway: "Highway", mixed: "Mixed", city: "City / traffic" }} />
            <Bars title="Unit" data={stats.breakdown.unit_used} labels={{ l100: "L/100km", kml: "km/L" }} />
            {stats.breakdown.top_pages.length > 0 && (
              <div className="mt-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">Top pages</p>
                <ul className="space-y-1 text-sm">
                  {stats.breakdown.top_pages.map((p) => (
                    <li key={p.path} className="flex justify-between gap-3"><span className="truncate text-zinc-300">{p.path}</span><span className="text-zinc-400">{p.visits}</span></li>
                  ))}
                </ul>
              </div>
            )}
          </Card>

          <Card title="Download statistics">
            <div className="grid gap-3">
              <BigButton busy={busy === "xlsx"} onClick={() => run("xlsx", async () => (await import("../lib/founderReports.js")).downloadStatsXlsx(stats))}>
                ⬇ Download Stats (.xlsx)
              </BigButton>
              <BigButton busy={busy === "pdf"} onClick={() => run("pdf", async () => (await import("../lib/founderReports.js")).downloadStatsPdf(stats))}>
                ⬇ Download Stats (.pdf)
              </BigButton>
            </div>
          </Card>

          <Enquiries onAuthLost={onLogout} />
          <BusinessPlan stats={stats} onAuthLost={onLogout} />
          <CompanyProfile onAuthLost={onLogout} />
          <Security onAuthLost={onLogout} />
          <p className="mt-6 text-center text-xs text-zinc-500">
            Anonymous analytics · no IPs or personal data stored · updated {new Date(stats.generated_at).toLocaleString("en-ZA")}
          </p>
        </>
      )}
    </div>
  );
}

function Kpi({ label, value, sub, small }) {
  return (
    <div className="rounded-2xl border border-edge bg-panel p-4">
      <p className="text-xs font-medium text-zinc-400">{label}</p>
      <p className={`mt-1 font-black text-white ${small ? "text-xl" : "text-3xl"}`}>{value}</p>
      <p className="mt-1 text-[11px] leading-snug text-zinc-500">{sub}</p>
    </div>
  );
}

const ENQUIRY_STATUSES = [
  ["new", "New"],
  ["contacted", "Contacted"],
  ["won", "Won"],
  ["closed", "Closed"],
];

// Leads from the /services "Get a free mock-up" form (personal data: shown only here, deleted after 12 months).
function Enquiries({ onAuthLost }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("new");

  const load = useCallback(() => {
    api("/enquiries").then(setData).catch((e) => (e.status === 401 ? onAuthLost() : setError(e.message)));
  }, [onAuthLost]);
  useEffect(load, [load]);

  const act = async (uid, options) => {
    try { await api(`/enquiries/${uid}`, options); load(); } catch (e) { e.status === 401 ? onAuthLost() : setError(e.message); }
  };
  const remove = (item) => {
    if (window.confirm(`Delete the enquiry from ${item.name}? This cannot be undone.`)) act(item.uid, { method: "DELETE" });
  };

  const items = (data?.items || []).filter((i) => filter === "all" || i.status === filter);
  const waLink = (contact) => {
    const digits = contact.replace(/[^0-9]/g, "");
    if (contact.includes("@") || digits.length < 9) return null;
    return `https://wa.me/${digits.startsWith("0") ? "27" + digits.slice(1) : digits}`;
  };

  return (
    <Card title="Enquiries" action={data && <span className="rounded-full bg-gold/15 px-2 py-0.5 text-[11px] font-semibold text-gold">{data.counts.new} new</span>}>
      {error && <p className="mb-3 text-sm text-red-300" role="alert">{error}</p>}
      {!data && !error && <p className="text-sm text-zinc-500">Loading…</p>}
      {data && (
        <>
          <div className="mb-3 flex flex-wrap gap-2 text-xs">
            {[...ENQUIRY_STATUSES, ["all", "All"]].map(([id, label]) => (
              <button key={id} type="button" onClick={() => setFilter(id)}
                className={`rounded-full border px-3 py-1.5 font-semibold ${filter === id ? "border-gold bg-gold text-ink" : "border-edge text-zinc-400"}`}>
                {label}{id !== "all" ? ` · ${data.counts[id]}` : ""}
              </button>
            ))}
          </div>
          {items.length ? (
            <ul className="space-y-3">
              {items.map((i) => (
                <li key={i.uid} className="rounded-xl border border-edge bg-ink p-3 text-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-white">{i.name}{i.business ? ` · ${i.business}` : ""}</p>
                      <p className="text-xs text-zinc-500">{i.service_label}{i.area ? ` · ${i.area}` : ""} · {timeAgo(i.created_at)}</p>
                    </div>
                    <select aria-label="Status" value={i.status} onChange={(e) => act(i.uid, { method: "PATCH", body: JSON.stringify({ status: e.target.value }) })}
                      className="rounded-lg border border-edge bg-panel px-2 py-1 text-xs text-zinc-200">
                      {ENQUIRY_STATUSES.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                    </select>
                  </div>
                  <p className="mt-2 whitespace-pre-line text-zinc-300">{i.message}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                    {waLink(i.contact) ? (
                      <a href={waLink(i.contact)} target="_blank" rel="noopener noreferrer" className="font-semibold text-emerald-300">WhatsApp {i.contact}</a>
                    ) : i.contact.includes("@") ? (
                      <a href={`mailto:${i.contact}`} className="font-semibold text-gold">{i.contact}</a>
                    ) : <span className="text-zinc-300">{i.contact}</span>}
                    <button type="button" onClick={() => remove(i)} className="ml-auto text-zinc-500 underline">Delete</button>
                  </div>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-zinc-500">No {filter === "all" ? "" : filter + " "}enquiries yet.</p>}
          <p className="mt-3 text-xs text-zinc-500">Personal details from the form · deleted automatically after {data.retention_days} days.</p>
        </>
      )}
    </Card>
  );
}

function Card({ title, children, action }) {
  return (
    <section className="mt-4 rounded-2xl border border-edge bg-panel p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-gold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function BigButton({ children, busy, ...props }) {
  return (
    <button type="button" disabled={busy} {...props}
      className="w-full rounded-xl border border-gold/50 bg-gold/10 py-4 text-base font-semibold text-gold transition active:scale-[0.99] disabled:opacity-60">
      {busy ? "Preparing…" : children}
    </button>
  );
}

function Bars({ title, data, labels }) {
  return (
    <div className="mt-3">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">{title}</p>
      {Object.entries(data).map(([key, pct]) => (
        <div key={key} className="mb-1.5">
          <div className="flex justify-between text-sm"><span className="text-zinc-300">{labels[key]}</span><span className="text-zinc-400">{pct}%</span></div>
          <div className="mt-1 h-2 rounded-full bg-ink"><div className="h-2 rounded-full bg-gold" style={{ width: `${Math.min(100, pct)}%` }} /></div>
        </div>
      ))}
    </div>
  );
}

/** Lightweight SVG line chart: visits (gold) and calculator runs (green) per day. */
function TrendChart({ data }) {
  const W = 340, H = 160, P = { l: 28, r: 8, t: 10, b: 22 };
  const { visitsPath, runsPath, max, ticks } = useMemo(() => {
    const max = Math.max(1, ...data.map((d) => Math.max(d.visits, d.runs)));
    const n = Math.max(1, data.length - 1);
    const x = (i) => P.l + (i / n) * (W - P.l - P.r);
    const y = (v) => H - P.b - (v / max) * (H - P.t - P.b);
    const line = (key) => data.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(d[key]).toFixed(1)}`).join(" ");
    const step = Math.max(1, Math.ceil(data.length / 5));
    const ticks = data.map((d, i) => ({ i, x: x(i), label: d.date.slice(5) })).filter((t) => t.i % step === 0 || t.i === data.length - 1);
    return { visitsPath: line("visits"), runsPath: line("runs"), max, ticks };
  }, [data]);

  if (!data.length) return <p className="text-sm text-zinc-500">No data yet.</p>;
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Daily visits and calculator runs">
        {[0, 0.5, 1].map((f) => {
          const yy = H - P.b - f * (H - P.t - P.b);
          return (
            <g key={f}>
              <line x1={P.l} x2={W - P.r} y1={yy} y2={yy} stroke="currentColor" className="text-edge" strokeDasharray="3 3" />
              <text x={P.l - 4} y={yy + 3} textAnchor="end" className="fill-zinc-500" fontSize="9">{Math.round(max * f)}</text>
            </g>
          );
        })}
        <path d={visitsPath} fill="none" stroke="#d4af37" strokeWidth="2.2" strokeLinejoin="round" />
        <path d={runsPath} fill="none" stroke="#c9ccd2" strokeWidth="2.2" strokeLinejoin="round" />
        {ticks.map((t) => (
          <text key={t.i} x={t.x} y={H - 6} textAnchor="middle" className="fill-zinc-500" fontSize="9">{t.label}</text>
        ))}
      </svg>
      <div className="mt-2 flex gap-4 text-xs text-zinc-400">
        <span className="flex items-center gap-1.5"><span className="h-2 w-4 rounded bg-[#d4af37]" />Visits</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-4 rounded bg-emerald-400" />Calculator runs</span>
      </div>
    </div>
  );
}

const TEXT_FIELDS = [
  ["company_name", "Company name"], ["enterprise_no", "Enterprise No."], ["location", "Location"],
  ["founder", "Founder"], ["founder_title", "Founder title"], ["website", "Website"], ["contact", "Contact"],
  ["tagline", "Tagline", true], ["executive_summary", "Executive summary", true], ["mission", "Mission", true],
  ["market", "Target market", true], ["tech_stack", "Technical stack", true], ["qualifications", "Qualifications", true],
  ["licensing_model", "Services & B2B licensing model", true], ["goals", "12-month goals", true],
];

function BusinessPlan({ stats, onAuthLost }) {
  const [profile, setProfile] = useState(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api("/profile").then(setProfile).catch((e) => (e.status === 401 ? onAuthLost() : setMsg(e.message)));
  }, [onAuthLost]);

  const set = (key, value) => setProfile((p) => ({ ...p, [key]: value }));
  const setProduct = (i, key, value) => setProfile((p) => ({ ...p, products: p.products.map((x, j) => (j === i ? { ...x, [key]: value } : x)) }));

  const save = async () => {
    setSaving(true);
    setMsg("");
    try {
      setProfile(await api("/profile", { method: "PUT", body: JSON.stringify(profile) }));
      setMsg("Saved ✓");
    } catch (e) {
      setMsg(e.message);
    } finally {
      setSaving(false);
    }
  };

  const download = async () => {
    setBusy(true);
    try {
      await (await import("../lib/founderReports.js")).downloadBusinessPlanPdf(profile, stats);
    } catch (e) {
      setMsg(`Download failed: ${e.message}`);
    } finally {
      setBusy(false);
    }
  };

  if (!profile) return <Card title="Business plan"><p className="text-sm text-zinc-500">{msg || "Loading profile…"}</p></Card>;

  const field = "w-full rounded-xl border border-edge bg-ink px-3 py-3 text-base text-white outline-none focus:border-gold";
  return (
    <Card title="Company & Business Plan">
      <p className="text-sm text-zinc-400">
        The PDF combines this profile with the live traction figures above ({RANGES.find((r) => r[0] === stats.range)[1].toLowerCase()}).
      </p>
      <div className="mt-3 grid gap-3">
        <BigButton busy={busy} onClick={download}>⬇ Download Updated Business Plan (PDF)</BigButton>
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open}
          className="w-full rounded-xl border border-edge py-3 text-sm font-semibold text-zinc-300 active:bg-ink">
          {open ? "Hide business plan editor ▴" : "Edit business plan ▾"}
        </button>
      </div>

      {open && (
        <div className="mt-4 space-y-4">
          {TEXT_FIELDS.map(([key, label, multi]) => (
            <label key={key} className="block">
              <span className="mb-1 block text-xs font-semibold text-zinc-400">{label}</span>
              {multi ? (
                <textarea rows={key === "executive_summary" ? 6 : 3} value={profile[key] || ""} onChange={(e) => set(key, e.target.value)} className={field} />
              ) : (
                <input value={profile[key] || ""} onChange={(e) => set(key, e.target.value)} className={field} />
              )}
            </label>
          ))}

          <div>
            <p className="mb-2 text-xs font-semibold text-zinc-400">Product portfolio</p>
            {profile.products.map((p, i) => (
              <div key={i} className="mb-3 space-y-2 rounded-xl border border-edge p-3">
                <input value={p.name} onChange={(e) => setProduct(i, "name", e.target.value)} className={field} aria-label="Product name" />
                <textarea rows={4} value={p.description} onChange={(e) => setProduct(i, "description", e.target.value)} className={field} aria-label="Product description" />
                <button type="button" onClick={() => setProfile((x) => ({ ...x, products: x.products.filter((_, j) => j !== i) }))}
                  className="text-xs text-red-300">Remove product</button>
              </div>
            ))}
            <button type="button" onClick={() => setProfile((x) => ({ ...x, products: [...x.products, { name: "New product", description: "" }] }))}
              className="text-sm font-semibold text-gold">+ Add product</button>
          </div>

          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-zinc-400">Services (one per line)</span>
            <textarea rows={5} value={(profile.services || []).join("\n")} onChange={(e) => set("services", e.target.value.split("\n"))} className={field} />
          </label>

          <div className="sticky bottom-3 flex items-center gap-3 rounded-xl border border-edge bg-panel/95 p-2 backdrop-blur">
            <button type="button" onClick={save} disabled={saving}
              className="flex-1 rounded-lg bg-gold py-3 font-bold text-ink disabled:opacity-60">{saving ? "Saving…" : "Save profile"}</button>
            {msg && <span className="text-sm text-zinc-300">{msg}</span>}
          </div>
          {profile._updated_at && <p className="text-xs text-zinc-500">Last saved {new Date(profile._updated_at).toLocaleString("en-ZA")}</p>}
        </div>
      )}
    </Card>
  );
}


function timeAgo(iso) {
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const h = Math.round(mins / 60);
  if (h < 24) return `${h} h ago`;
  return new Date(iso).toLocaleDateString("en-ZA", { day: "numeric", month: "short" });
}

/** Ultimate Connect usage: anonymous events sent by the app itself (web + Android), plus GitHub APK downloads. */
function UltimateConnectCard({ uc }) {
  const n = (v) => (v ?? 0).toLocaleString("en-ZA");
  const c = uc.counts || {};
  const taps = [
    ["Call taps", c.call], ["WhatsApp taps", c.whatsapp], ["Directions taps", c.directions],
    ["Website taps", c.website], ["Searches", c.search], ["Businesses registered", c.register],
  ];
  const maxOpens = Math.max(1, ...uc.daily_opens.map((d) => d.opens));
  const platforms = Object.entries(uc.platforms || {});
  return (
    <Card title="Ultimate Connect app" action={<span className="text-[11px] text-zinc-500">web + Android</span>}>
      <div className="grid grid-cols-2 gap-3">
        <Kpi label="App opens" value={n(c.open)} sub={`${n(uc.users)} app users`} />
        <Kpi label="APK downloads" value={uc.apk_downloads == null ? "—" : n(uc.apk_downloads)} sub="All time, from GitHub" />
        <Kpi label="Screens viewed" value={n(c.screen)} sub={platforms.length ? platforms.map(([p, v]) => `${p} ${v}`).join(" · ") : "No users yet"} small />
        <Kpi label="Contact taps" value={n((c.call || 0) + (c.whatsapp || 0) + (c.directions || 0) + (c.website || 0))} sub="Call · WhatsApp · Directions · Website" small />
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
        {taps.map(([label, v]) => (
          <li key={label} className="flex justify-between gap-2"><span className="text-zinc-400">{label}</span><span className="font-semibold text-white">{n(v)}</span></li>
        ))}
      </ul>
      <p className="mb-1 mt-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">Daily app opens</p>
      <div className="flex h-16 items-end gap-[2px]" role="img" aria-label="Daily Ultimate Connect app opens">
        {uc.daily_opens.map((d) => (
          <div key={d.date} title={`${d.date}: ${d.opens}`} className="flex-1 rounded-t bg-gold/80" style={{ height: `${Math.max(3, (d.opens / maxOpens) * 100)}%`, opacity: d.opens ? 1 : 0.25 }} />
        ))}
      </div>
      {uc.top_screens.length > 0 && (
        <div className="mt-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">Top screens</p>
          <ul className="space-y-1 text-sm">
            {uc.top_screens.map((s) => (
              <li key={s.screen} className="flex justify-between gap-3"><span className="truncate text-zinc-300">{s.screen}</span><span className="text-zinc-400">{n(s.views)}</span></li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}

function AppsTable({ apps }) {
  const max = Math.max(1, ...apps.map((a) => a.uses));
  return (
    <ul className="space-y-3">
      {apps.map((a) => (
        <li key={a.id}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="font-medium text-zinc-200">{a.name}</span>
            <span className="shrink-0 font-bold text-white">{a.uses.toLocaleString("en-ZA")}</span>
          </div>
          <div className="mt-1 h-1.5 rounded-full bg-ink"><div className="h-1.5 rounded-full bg-gold" style={{ width: `${(a.uses / max) * 100}%` }} /></div>
          <p className="mt-1 text-[11px] text-zinc-500">
            {a.unique_sessions} visitors · {a.uses_7d} in last 7 days · {a.last_used ? `last ${timeAgo(a.last_used)}` : "not used yet"}
          </p>
        </li>
      ))}
    </ul>
  );
}

const fieldCls = "w-full rounded-xl border border-edge bg-ink px-3 py-3 text-base text-white outline-none focus:border-gold";

function CompanyProfile({ onAuthLost }) {
  const [c, setC] = useState(null);
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api("/company").then(setC).catch((e) => (e.status === 401 ? onAuthLost() : setMsg(e.message)));
  }, [onAuthLost]);

  const set = (k, v) => setC((x) => ({ ...x, [k]: v }));
  const save = async () => {
    setSaving(true);
    setMsg("");
    try {
      const { _updated_at, ...body } = c;
      setC(await api("/company", { method: "PUT", body: JSON.stringify({ ...body, links: (body.links || []).map((l) => l.trim()).filter(Boolean) }) }));
      setMsg("Saved ✓");
    } catch (e) {
      setMsg(e.status === 401 ? (onAuthLost(), "") : e.message);
    } finally {
      setSaving(false);
    }
  };

  if (!c) return <Card title="Company profile"><p className="text-sm text-zinc-500">{msg || "Loading…"}</p></Card>;
  const fields = [
    ["company_name", "Company name"], ["enterprise_no", "Registration / Enterprise No."], ["registration_details", "Registration details", true],
    ["location", "Address / location"], ["founder", "Founder"], ["founder_title", "Founder title"], ["email", "Email"],
    ["phone", "Phone / WhatsApp"], ["contact", "Contact line (used in PDFs)"], ["website", "Website (https://…)"], ["logo_url", "Logo URL (https://…)"],
  ];
  return (
    <Card title="Company profile">
      <div className="flex items-center gap-3">
        {c.logo_url ? <img src={c.logo_url} alt="" className="h-12 w-12 rounded-xl bg-white object-contain p-1" referrerPolicy="no-referrer" />
          : <span className="grid h-12 w-12 place-items-center rounded-xl bg-gold text-xl font-black text-ink">{(c.company_name || "M")[0]}</span>}
        <div className="min-w-0">
          <p className="truncate font-bold text-white">{c.company_name}</p>
          <p className="truncate text-xs text-zinc-400">{c.enterprise_no} · {c.location}</p>
        </div>
      </div>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open}
        className="mt-3 w-full rounded-xl border border-edge py-3 text-sm font-semibold text-zinc-300 active:bg-ink">
        {open ? "Close editor ▴" : "Edit company profile ▾"}
      </button>
      {open && (
        <div className="mt-4 space-y-4">
          {fields.map(([k, label, multi]) => (
            <label key={k} className="block">
              <span className="mb-1 block text-xs font-semibold text-zinc-400">{label}</span>
              {multi ? <textarea rows={3} value={c[k] || ""} onChange={(e) => set(k, e.target.value)} className={fieldCls} />
                : <input value={c[k] || ""} onChange={(e) => set(k, e.target.value)} className={fieldCls}
                    inputMode={k === "email" ? "email" : k === "phone" ? "tel" : k.endsWith("url") || k === "website" ? "url" : "text"} />}
            </label>
          ))}
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-zinc-400">Links (one per line, https://…)</span>
            <textarea rows={4} value={(c.links || []).join("\n")} onChange={(e) => set("links", e.target.value.split("\n"))} className={fieldCls} />
          </label>
          <div className="sticky bottom-3 flex items-center gap-3 rounded-xl border border-edge bg-panel/95 p-2 backdrop-blur">
            <button type="button" onClick={save} disabled={saving} className="flex-1 rounded-lg bg-gold py-3 font-bold text-ink disabled:opacity-60">
              {saving ? "Saving…" : "Save company profile"}
            </button>
            {msg && <span className="text-sm text-zinc-300">{msg}</span>}
          </div>
        </div>
      )}
    </Card>
  );
}

function Security({ onAuthLost }) {
  const [status, setStatus] = useState(null);
  const [setup, setSetup] = useState(null);
  const [code, setCode] = useState("");
  const [codes, setCodes] = useState(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(() => {
    api("/2fa").then(setStatus).catch((e) => (e.status === 401 ? onAuthLost() : setMsg(e.message)));
  }, [onAuthLost]);
  useEffect(refresh, [refresh]);

  const call = async (path, body) => {
    setBusy(true);
    setMsg("");
    try {
      return await api(path, { method: "POST", body: body ? JSON.stringify(body) : undefined });
    } catch (e) {
      if (e.status === 401) onAuthLost();
      setMsg(e.message);
      return null;
    } finally {
      setBusy(false);
      setCode("");
    }
  };

  const start = async () => { const r = await call("/2fa/setup"); if (r) { setSetup(r); setCodes(null); } };
  const enable = async () => { const r = await call("/2fa/enable", { code }); if (r) { setCodes(r.backup_codes); setSetup(null); refresh(); } };
  const newCodes = async () => { const r = await call("/2fa/backup-codes", { code }); if (r) { setCodes(r.backup_codes); refresh(); } };
  const disable = async () => { const r = await call("/2fa/disable", { code }); if (r) { setCodes(null); refresh(); setMsg("2FA turned off"); } };

  const codeInput = (
    <input inputMode="numeric" autoComplete="one-time-code" value={code} maxLength={12} onChange={(e) => setCode(e.target.value.trim())}
      placeholder="6-digit code" className={`${fieldCls} text-center tracking-[0.25em]`} />
  );

  return (
    <Card title="Security · Two-factor (2FA)">
      {!status ? <p className="text-sm text-zinc-500">{msg || "Loading…"}</p> : (
        <div className="space-y-3">
          <p className={`text-sm font-semibold ${status.enabled ? "text-emerald-300" : "text-amber-300"}`}>
            {status.enabled ? `✓ 2FA is on · ${status.backup_codes_left} backup codes left` : "2FA is off — your portal is protected by password only"}
          </p>

          {codes && (
            <div className="rounded-xl border border-gold/50 bg-gold/10 p-3">
              <p className="text-sm font-bold text-gold">Your backup codes — save them now</p>
              <p className="mt-1 text-xs text-zinc-300">Each works once if you lose your phone. They won't be shown again.</p>
              <ul className="mt-3 grid grid-cols-2 gap-2 font-mono text-base text-white">{codes.map((c) => <li key={c}>{c}</li>)}</ul>
              <button type="button" onClick={() => navigator.clipboard?.writeText(codes.join("\n")).then(() => setMsg("Codes copied"))}
                className="mt-3 w-full rounded-lg border border-gold/50 py-2.5 text-sm font-semibold text-gold">Copy codes</button>
            </div>
          )}

          {!status.enabled && !setup && <BigButton busy={busy} onClick={start}>Set up 2FA</BigButton>}

          {setup && (
            <div className="space-y-3">
              <p className="text-sm text-zinc-300">1. Scan with Google Authenticator, Microsoft Authenticator or your iPhone's Passwords app.</p>
              <img src={setup.qr_svg} alt="2FA QR code" className="mx-auto w-56 rounded-xl bg-white p-2" />
              <p className="break-all text-center text-xs text-zinc-400">Can't scan? Enter this key: <span className="font-mono text-zinc-200">{setup.secret}</span></p>
              <a href={setup.otpauth_uri} className="block text-center text-sm font-semibold text-gold">Open in authenticator app on this phone</a>
              <p className="text-sm text-zinc-300">2. Enter the 6-digit code it shows:</p>
              {codeInput}
              <BigButton busy={busy} onClick={enable}>Turn on 2FA</BigButton>
            </div>
          )}

          {status.enabled && (
            <div className="space-y-3">
              <p className="text-xs text-zinc-400">Enter a current code to manage 2FA:</p>
              {codeInput}
              <div className="grid grid-cols-2 gap-2">
                <button type="button" disabled={busy || code.length < 6} onClick={newCodes} className="rounded-lg border border-edge py-3 text-sm font-semibold text-zinc-200 disabled:opacity-50">New backup codes</button>
                <button type="button" disabled={busy || code.length < 6} onClick={disable} className="rounded-lg border border-red-500/50 py-3 text-sm font-semibold text-red-300 disabled:opacity-50">Turn off 2FA</button>
              </div>
            </div>
          )}
          {msg && <p className="text-sm text-zinc-300" role="status">{msg}</p>}
        </div>
      )}
    </Card>
  );
}
