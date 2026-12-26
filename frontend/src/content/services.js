// Service and area landing pages (/website-design-brakpan and friends).
// Each page targets the searches people make when they want to hire someone for that service.
// Keep claims factual: only real projects, real prices (from the Pricing tiers) and real policies.

export const SERVICES = {
  "/website-design-brakpan": {
    tier: "Business Website & SEO Launchpad",
    extraTier: "Monthly Care, Hosting & Support",
    kicker: "Website design · Brakpan & East Rand",
    h1: "Website design in Brakpan and the East Rand",
    title: "Website Design in Brakpan & East Rand | Affordable Business Websites | iammasterheavenly",
    description:
      "Custom, mobile-first business websites designed and built in Brakpan, Ekurhuleni. Local SEO, WhatsApp click-to-chat and fast hosting, from R2,250 once-off.",
    intro:
      "iammasterheavenly is a Brakpan software company that builds fast, mobile-first websites for small businesses across the East Rand: Brakpan, Benoni, Boksburg, Springs, Nigel, Germiston and Kempton Park, and anywhere else in South Africa online. Your site is hand-built (no slow page-builder template), set up so Google can find it, and wired to WhatsApp so visitors can contact you in one tap.",
    benefits: [
      ["Built for phones first", "Most of your customers will find you on a phone. Every page is designed for small screens first, then scaled up for laptops."],
      ["Local SEO included", "Page titles, descriptions, a sitemap and Google business data are set up for your town and services, so you have a fair chance of showing up when locals search."],
      ["WhatsApp click-to-chat", "A WhatsApp button on every page opens a chat with you, with a message already typed, so enquiries don't get lost in a contact form."],
      ["Fast, secure hosting", "Sites are hosted on Cloudflare's global network with free HTTPS, so they load quickly and stay online during load-shedding at your end."],
    ],
    steps: [
      ["Tell us what you need", "Fill in the 60-second project form or send a WhatsApp. We agree on pages, content and a fixed quote in writing."],
      ["First design", "You get a first version to look at, usually within 5–7 working days after the deposit and your content."],
      ["Changes", "Two rounds of changes are included so it looks and reads the way you want."],
      ["Launch", "We connect your domain, submit the site to Google Search Console and hand everything over."],
    ],
    related: { label: "See the Enterprise CRM case study", href: "/work/eafrica-crm" },
    faqs: [
      ["How much does a website cost in Brakpan?", "Business websites start from R2,250 once-off (10% off the usual R2,500). Larger sites with more pages, online booking or a shop are quoted on scope. Optional hosting, backups and monthly edits start from R405 a month."],
      ["How long does it take to build a website?", "A standard business website usually takes one to two weeks from deposit to launch. The first design normally arrives within 5–7 working days once we have your text and photos."],
      ["Do I need my own domain name?", "If you already have one, we connect it. If not, we help you register a .co.za domain in your business's name, so you own it."],
      ["Can we meet in person?", "Most projects run over WhatsApp, email and video calls, which works for clients anywhere in South Africa. As a Brakpan business, an in-person meeting on the East Rand can be arranged."],
      ["Will my website show up on Google?", "Every site is built so Google can read it, has a sitemap, and is submitted to Google Search Console at launch. Rankings also depend on competition and your Google reviews, so nobody can honestly promise first place."],
    ],
  },

  "/app-development-ekurhuleni": {
    tier: "Custom Web App / MVP / Portal",
    extraTier: "Monthly Care, Hosting & Support",
    kicker: "App development · Ekurhuleni & Gauteng",
    h1: "Web and mobile app development in Ekurhuleni",
    title: "App Developer in Ekurhuleni & Gauteng | Custom Web Apps, Portals & MVPs | iammasterheavenly",
    description:
      "Custom web apps, client portals, CRMs and mobile apps built in Ekurhuleni, Gauteng. React, FastAPI and PostgreSQL, secure sign-in and admin dashboards, from R4,950.",
    intro:
      "Need software that fits how your business actually works? iammasterheavenly builds custom web apps, client and member portals, CRMs, booking systems and minimum viable products (MVPs) for businesses in Ekurhuleni, Johannesburg, Pretoria and across South Africa. Apps run in any browser and can be packaged as an Android or iPhone app when you need one.",
    benefits: [
      ["Built around your workflow", "Instead of bending your business around off-the-shelf software, you get screens, roles and reports designed for your team."],
      ["Secure by default", "Proper sign-in with roles, two-step verification where it matters, and records of who changed what, with POPIA in mind."],
      ["Admin dashboard and exports", "See what's happening at a glance and export to PDF or Excel for your accountant, auditor or board."],
      ["Works when the internet doesn't", "For shops and field teams, apps can be built offline-first so they keep working during outages and sync when the connection is back."],
    ],
    steps: [
      ["Discovery", "We map out who uses the app, what they need to do and what success looks like, then agree on a written scope and quote."],
      ["Build in stages", "You see working screens early and often, so changes happen before they become expensive."],
      ["Testing", "Key features get automated tests, and you test with real users before launch."],
      ["Launch and support", "We deploy it, train your team and keep it updated on an optional monthly care plan."],
    ],
    related: { label: "Read how we built a 27-screen company CRM", href: "/work/eafrica-crm" },
    faqs: [
      ["How much does a custom app cost in South Africa?", "Custom web apps, portals and MVPs start from R4,950 once-off (10% off the usual R5,500) for a focused first version. Bigger systems with many roles, integrations or a mobile app are quoted after a short discovery call."],
      ["Do you build Android and iPhone apps?", "Yes. Most projects start as a web app that works on every phone, and can then be packaged for the Google Play Store and Apple App Store with React Native when that's worth it for you."],
      ["What technology do you use?", "Usually React for the screens, FastAPI (Python) or Node.js for the server and PostgreSQL for the database, hosted on Cloudflare and Render. You own the code and the data."],
      ["Can you connect to systems we already use?", "Often, yes: payment gateways like PayFast, Paystack and Stripe, WhatsApp, email, SMS, spreadsheets and most systems that offer an API."],
      ["Who owns the app when it's done?", "You do. The code, the data and the accounts it runs on are handed over to your business."],
    ],
  },

  "/whatsapp-chatbot-south-africa": {
    tier: "WhatsApp / Telegram AI Assistant",
    kicker: "WhatsApp & AI automation · South Africa",
    h1: "WhatsApp chatbot and AI assistant for South African businesses",
    title: "WhatsApp Chatbot for Business in South Africa | 24/7 AI Assistant | iammasterheavenly",
    description:
      "A 24/7 WhatsApp or Telegram AI assistant for your business: answers FAQs, captures leads and books appointments. Built in South Africa, from R855 setup + R315 a month.",
    intro:
      "Your customers are already on WhatsApp. An AI assistant from iammasterheavenly answers their questions any time of day, in plain language, using information about your own business: prices, hours, services and policies. It collects the details of people who want to buy or book, and passes them straight to you, so you spend your time on real customers instead of the same questions.",
    benefits: [
      ["Answers 24/7", "Common questions about prices, hours, location and services get an instant reply, based on information you approve, even at night and on weekends."],
      ["Captures leads for you", "When someone wants a quote or a booking, the assistant collects their name, number and what they need, and sends it to you."],
      ["Books appointments", "Customers can pick an available time without the back-and-forth."],
      ["Knows your business", "It answers from a knowledge base about your business that we set up together and keep updated, and hands over to a person when it should."],
    ],
    steps: [
      ["Collect your information", "We gather your FAQs, prices, services and the way you like to talk to customers."],
      ["Set up and connect", "We connect the assistant to WhatsApp or Telegram and set up where leads and bookings go."],
      ["Test together", "You try it with real questions and we tune the answers until you're happy."],
      ["Go live and improve", "It goes live on your number, and we review the conversations each month to keep improving the answers."],
    ],
    related: { label: "See the AI assistants on the home page", href: "/#ai" },
    faqs: [
      ["How much does a WhatsApp chatbot cost?", "Setup starts from R855 once-off plus R315 a month (10% off the usual R950 and R350). WhatsApp itself (Meta) charges small per-conversation fees for some message types on business accounts; these are separate and explained upfront."],
      ["Can it use my existing WhatsApp number?", "Often, yes. Depending on how it is connected, a number used by the assistant may not also work in the normal WhatsApp app, so some businesses use a separate number for it. We'll check your setup and advise before anything changes."],
      ["Does it work in other South African languages?", "AI assistants can understand and reply in many languages. We test the languages your customers use before going live."],
      ["What happens if it doesn't know the answer?", "It tells the customer honestly and passes the conversation to you, rather than guessing."],
      ["Is it only for WhatsApp?", "No. The same assistant can run on Telegram, and on your website as a chat box."],
    ],
  },

  "/stock-system-spaza-shops": {
    tier: "Custom Web App / MVP / Portal",
    kicker: "Stock control · Spaza shops & mini-markets",
    h1: "Stock system for spaza shops and small retailers",
    title: "Stock System for Spaza Shops & Mini-Markets | Works Offline | TraceSA by iammasterheavenly",
    description:
      "TraceSA: an offline-first stock and expiry system for spaza shops, tuck shops and mini-markets in South Africa. Barcode counting, expiry alerts and a credit book with WhatsApp reminders.",
    intro:
      "TraceSA (formerly Spaza Stock) is a stock system made for South African spaza shops, tuck shops and independent mini-markets. It runs on a phone, keeps working when the power or data is off, and helps you stop losing money to miscounts, expired stock and unpaid credit.",
    benefits: [
      ["Works offline", "Count, sell and receive stock during load-shedding or without data. Everything syncs when the connection comes back."],
      ["Expiry alerts (FEFO)", "Colour-coded alerts show what expires first, so you sell it first and throw less away."],
      ["Barcode counting", "Scan products with your phone's camera to count stock quickly and accurately."],
      ["Credit book with WhatsApp reminders", "Keep track of who owes what, and send a polite WhatsApp reminder in one tap."],
    ],
    steps: [
      ["Try the demo", "Open TraceSA on your phone and look around with sample stock."],
      ["Add your stock", "Scan or type in your products, prices and expiry dates."],
      ["Run your shop", "Record sales, receive deliveries and check your alerts each day."],
      ["Get custom features", "Need something specific for your shop or a group of shops? We can build it."],
    ],
    cta: { label: "Open TraceSA", href: "/tracesa/" },
    related: { label: "Read the TraceSA case study", href: "/showcase#tracesa" },
    faqs: [
      ["What is the best stock system for a spaza shop?", "One that works on a phone, keeps working without power or data, and is simple enough to use every day. TraceSA was built for exactly that, with expiry tracking and a credit book included."],
      ["Does it work without internet?", "Yes. TraceSA is offline-first: you can keep counting and selling during load-shedding or with no data, and it syncs when you're back online."],
      ["Do I need a computer?", "No. It runs on an ordinary Android phone or any phone with a modern browser."],
      ["Can it help with health inspections and compliance?", "TraceSA keeps expiry, recall and inspection records that you can show when asked."],
      ["Can you build a custom version for my business?", "Yes. Custom stock, ordering or multi-branch systems start from R4,950 once-off for a focused first version; tell us what you need and we'll quote."],
    ],
  },
};

export const SERVICE_PATHS = Object.keys(SERVICES);
