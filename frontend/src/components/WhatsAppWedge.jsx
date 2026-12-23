// Productized vertical offer for SA retail, spaza shops and local service businesses.
const POINTS = [
  ["24/7 WhatsApp ordering", "Customers order, ask prices and check stock on WhatsApp — even at 22:00 on a Sunday."],
  ["Live stock behind every order", "Orders come off your real stock, with low-stock and expiry alerts, so you never sell what you don't have."],
  ["Bookings without phone tag", "Salons, workshops and clinics: customers pick a free slot on WhatsApp and you get the booking straight away."],
  ["Works through load-shedding", "Offline-first: the till and stock counts keep working with no data or power, then sync when you're back."],
];

export default function WhatsAppWedge() {
  return (
    <div className="overflow-hidden rounded-3xl border border-gold/40 bg-gradient-to-br from-gold/10 via-panel to-ink">
      <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-gold">For shops, spazas &amp; local services</p>
          <h2 className="mt-2 text-3xl font-black leading-tight text-white sm:text-4xl">Stop losing 25% to middlemen</h2>
          <p className="mt-4 text-zinc-300">
            Delivery and booking apps can take a big cut of every sale. Get your own{" "}
            <span className="font-semibold text-white">24/7 WhatsApp Ordering, Stock &amp; Booking Automation</span> instead —
            your customers, your brand, your profit — for one low flat monthly fee and no commission.
          </p>
          <p className="mt-3 text-sm text-zinc-400">
            Powered by TraceSA, our offline-first stock and traceability platform, and the same multi-channel bot engine that
            runs our WhatsApp, Telegram, Messenger and Instagram assistants.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="/start-project" className="rounded-lg bg-gold px-5 py-3 font-semibold text-ink transition hover:bg-gold-dim">Get a WhatsApp ordering quote</a>
            <a href="#ai" className="rounded-lg border border-edge px-5 py-3 font-semibold text-white transition hover:border-gold hover:text-gold">Test the live AI assistant</a>
          </div>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          {POINTS.map(([title, body]) => (
            <li key={title} className="rounded-xl border border-edge bg-ink/60 p-4">
              <p className="font-semibold text-white">{title}</p>
              <p className="mt-1 text-sm leading-relaxed text-zinc-400">{body}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
