// Company details used across the site. Change them here once.
export const COMPANY = {
  name: "iammasterheavenly (Pty) Ltd",
  shortName: "iammasterheavenly",
  enterpriseNo: "2026/716018/07", // CIPC enterprise (registration) number
  founder: "Ndikho Master Ndzima",
  founderShort: "Master",
  email: "master@iammasterheavenly.co.za",
  // Same wording and hours as the Google Business Profile, so Google sees one consistent business.
  serviceArea: ["Brakpan", "Ekurhuleni", "Gauteng", "Remote Worldwide"],
  hours: [
    ["Mon – Fri", "17:00 – 21:00"],
    ["Saturday", "Closed (Sabbath)"],
    ["Sunday", "14:00 – 21:00"],
  ],
};

// All enquiries go straight to Master's WhatsApp.
export const WHATSAPP_NUMBER = "27672766216"; // 067 276 6216
export const WHATSAPP_DISPLAY = "067 276 6216";

export function whatsappLink(message = "Hi Master, I found you on the iammasterheavenly website.") {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
