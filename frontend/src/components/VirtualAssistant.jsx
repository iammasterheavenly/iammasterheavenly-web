import { whatsappLink } from "../lib/company.js";

// Remote Virtual Assistant (VA) service for busy business owners and CEOs — local or overseas (e.g. UK).
const SERVICES = [
  ["📥", "Inbox management", "Sort, prioritise and reply to email, chase follow-ups and flag only what needs your attention."],
  ["📅", "Calendar & scheduling", "Book, confirm and reschedule meetings across time zones (UK / South Africa), with reminders."],
  ["🗂️", "Workflow & task tracking", "Keep every business's tasks, deadlines and projects organised in Asana, Trello or Notion — shared with you."],
  ["🏢", "Multi-business admin", "Client and supplier emails, quotes, invoices, data capture and document filing across all your businesses."],
  ["📝", "Daily & weekly briefings", "A short summary of what's done, what's due and what needs your decision — so you always know what's next."],
  ["💻", "Tech & web support", "Website updates, online forms, shared drives and simple automations, handled by an IT-trained assistant."],
];

const STEPS = [
  ["Intro call", "We talk through your businesses, tools and the tasks you want off your plate."],
  ["Set up access", "You share the inbox, calendar and workspace access you're comfortable with — confidentiality guaranteed."],
  ["Daily support", "I work during your business hours (South Africa is only 1–2 hours ahead of the UK) and report back."],
  ["Review & grow", "We review weekly and add more tasks or businesses as you need."],
];

const TOOLS = ["Gmail & Google Workspace", "Outlook / Microsoft 365", "Asana", "Trello", "Notion", "Slack", "WhatsApp Business", "Zoom & Google Meet"];

/** Virtual Assistant service section (#va). */
export default function VirtualAssistant() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SERVICES.map(([icon, title, text]) => (
          <article key={title} className="rounded-2xl border border-edge bg-panel p-6">
            <p className="text-2xl" aria-hidden="true">{icon}</p>
            <h3 className="mt-3 text-lg font-bold text-white">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">{text}</p>
          </article>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <article className="rounded-2xl border border-gold/40 bg-panel p-6 sm:p-8">
          <span className="w-fit rounded-full bg-gold/15 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold">
            How it works
          </span>
          <ol className="mt-4 space-y-4">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="flex gap-4">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gold font-bold text-ink">{i + 1}</span>
                <div>
                  <p className="font-semibold text-white">{title}</p>
                  <p className="text-sm leading-relaxed text-zinc-400">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </article>

        <article className="flex flex-col rounded-2xl border border-emerald-500/40 bg-gradient-to-br from-emerald-500/10 via-panel to-panel p-6 sm:p-8">
          <span className="w-fit rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
            For busy founders & CEOs
          </span>
          <h3 className="mt-3 text-2xl font-extrabold text-white">Run several businesses without drowning in admin</h3>
          <p className="mt-3 leading-relaxed text-zinc-300">
            Whether you're in South Africa, the UK or anywhere else, a remote assistant keeps your inbox under control,
            your diary organised and every business's to-do list visible in one shared workspace. Available part-time,
            full-time or per project.
          </p>
          <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-zinc-500">Tools I work with</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {TOOLS.map((t) => (
              <span key={t} className="rounded-md border border-edge bg-ink px-2 py-0.5 text-xs text-zinc-300">{t}</span>
            ))}
          </div>
          <div className="mt-auto flex flex-wrap gap-3 pt-6">
            <a href={whatsappLink("Hi Master, I'm interested in a virtual assistant for my business(es).")} target="_blank" rel="noopener noreferrer"
              className="rounded-lg bg-emerald-500 px-5 py-3 font-semibold text-ink transition hover:bg-emerald-400">
              Hire a virtual assistant
            </a>
            <a href="/cv" className="rounded-lg border border-edge px-5 py-3 font-semibold text-white transition hover:border-gold hover:text-gold">
              View my CV
            </a>
          </div>
        </article>
      </div>
      <p className="text-center text-xs text-zinc-500">
        Your emails, documents and business information are kept strictly confidential.
      </p>
    </div>
  );
}
