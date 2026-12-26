import { useEffect } from "react";
import { COMPANY, WHATSAPP_DISPLAY } from "../lib/company.js";

// Keep this in step with what the code really does: backend/leads.py, backend/analytics.py, backend/main.py (chat)
// and everything that uses localStorage in src/. Update UPDATED whenever the text changes.
const UPDATED = "26 December 2026";

const link = "text-gold underline underline-offset-4";
const Mail = () => <a className={link} href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>;

const SECTIONS = [
  ["who", "Who is responsible", (
    <>
      <p>{COMPANY.name} (Enterprise No. {COMPANY.enterpriseNo}), based in Brakpan, Gauteng, is the responsible party under the Protection of Personal Information Act (POPIA). Our Information Officer is {COMPANY.founder}, the founder and director.</p>
      <p>Contact: <Mail /> or WhatsApp {WHATSAPP_DISPLAY}.</p>
    </>
  )],
  ["collect", "What we collect and why", (
    <ul>
      <li><strong>Project requests.</strong> Your name, business name (optional), WhatsApp number, project type, timeline, budget, any note you add and a referral code if you used one. We use this to contact you, prepare a quote and do the work.</li>
      <li><strong>Referral programme.</strong> Your name and WhatsApp number, so we can give you a code, contact you and pay commission.</li>
      <li><strong>AI assistant.</strong> The messages you type, so it can answer. The website chat is not saved in our database. If you use one of our assistants on another app, recent messages are kept for a short time so it can follow the conversation. Please don't share ID numbers, bank details, passwords or health information in a chat.</li>
      <li><strong>Email, WhatsApp and calls.</strong> Your contact details and what you send us, so we can reply.</li>
      <li><strong>Anonymous statistics.</strong> Pages viewed, features used and which calculator options were chosen. This uses a random number that lasts for one browser tab. We don't store your name, IP address, location or what you type. If your browser sends "Do Not Track", we don't record these statistics. Cloudflare, which hosts the site, also measures visits and page speed.</li>
    </ul>
  )],
  ["basis", "When we may use it", (
    <p>We use your information with your consent (you tick a box on our forms), to prepare or carry out an agreement with you, to meet legal duties such as tax records, or for our legitimate interest in running and protecting this website. Giving us your details is voluntary, but we can't quote or pay commission without a way to reach you.</p>
  )],
  ["device", "What is saved on your device", (
    <>
      <p>This website doesn't use advertising cookies. Your browser may remember a saved vehicle for the fuel calculator, a referral code from a link you opened, whether sounds are on, and whether you have seen the opening animation. You can remove these by clearing this site's data in your browser.</p>
      <p>The calculators work on your device. If you search for a vehicle, the words you search are sent to our server to find it.</p>
    </>
  )],
  ["share", "Who else handles it", (
    <>
      <p>We never sell your information. We share it only with services that help us run the website, or when the law requires it:</p>
      <ul>
        <li><strong>Cloudflare</strong> delivers the website, and <strong>Render</strong> and our database host run the server and store form details.</li>
        <li><strong>Anthropic</strong> processes chat messages to write replies when the AI assistant is running in live mode. In demo mode, our own server answers.</li>
        <li><strong>Meta (WhatsApp, Messenger, Instagram) and Telegram</strong> carry messages you send through those apps. New project requests may also be sent to the founder through Telegram as an alert.</li>
        <li><strong>Google Fonts</strong> supplies the lettering, so Google receives your IP address when a page loads.</li>
        <li><strong>YouTube or TikTok</strong> receive information if you open a page that contains their videos.</li>
      </ul>
      <p>Like any website, these companies receive technical details such as your IP address to deliver the service. Some of them store or process information outside South Africa. By sending us your details, you agree to that transfer for the purposes on this page.</p>
    </>
  )],
  ["keep", "How long we keep it", (
    <p>We keep project and referral details only for as long as we need them for your enquiry, our work together or commission owed to you, and then for as long as the law requires, for example for tax records. You can ask us to delete them sooner, and we will unless the law says we must keep them.</p>
  )],
  ["protect", "How we protect it", (
    <p>The website uses an encrypted (HTTPS) connection, and enquiries can only be opened in a password-protected area. No system is perfectly secure. If a breach affects your information, we will tell you and the Information Regulator as POPIA requires.</p>
  )],
  ["rights", "Your rights", (
    <>
      <p>You can ask what we hold about you, ask us to correct or delete it, object to how we use it, or withdraw your consent at any time. Email <Mail /> and tell us what you need. We may ask you to confirm who you are first.</p>
      <p>If you're unhappy with our answer, you can complain to the Information Regulator of South Africa at <a className={link} href="https://inforegulator.org.za/" target="_blank" rel="noopener noreferrer">inforegulator.org.za</a>.</p>
    </>
  )],
  ["children", "Children", (
    <p>Our services are for businesses and adults. We don't knowingly collect information from anyone under 18 without a parent or guardian's consent. If you think a child has sent us their details, tell us and we'll delete them.</p>
  )],
  ["apps", "Apps and other websites", (
    <p>This policy covers iammasterheavenly.co.za. The apps and demos we link to, such as Ultimate Connect and TraceSA, handle information separately. Use only made-up details in our demos, because other people may see them.</p>
  )],
  ["changes", "Changes to this policy", (
    <p>If we change how we use personal information, we will update this page and the date at the top.</p>
  )],
];

export default function PrivacyPage() {
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
      <h1 className="text-4xl font-black text-white sm:text-5xl">Privacy policy</h1>
      <p className="mt-3 text-zinc-400">Last updated: {UPDATED}</p>
      <p className="mt-6 text-lg leading-relaxed text-zinc-300">
        In short: we collect only what we need to answer you and do the work, we never sell it, and you can ask us to delete it.
      </p>
      {SECTIONS.map(([id, title, body]) => (
        <section key={id} id={id} className="mt-10 scroll-mt-28">
          <h2 className="text-2xl font-bold text-white">{title}</h2>
          <div className="mt-3 space-y-3 leading-relaxed text-zinc-300 [&_li]:mt-2 [&_strong]:text-white [&_ul]:list-disc [&_ul]:pl-5">{body}</div>
        </section>
      ))}
    </article>
  );
}
