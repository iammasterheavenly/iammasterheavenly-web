// Client-side exports for the founder portal. The heavy libraries (SheetJS, jsPDF) are loaded only when a
// download button is tapped, so they never slow down the public website.

const RANGE_LABEL = { "7d": "Last 7 days", "30d": "Last 30 days", all: "All time" };
const NAVY = [27, 54, 93];
const GOLD = [154, 123, 31];
const GREY = [90, 98, 112];

const stamp = () => new Date().toISOString().slice(0, 10);
const fmtDate = (d = new Date()) => d.toLocaleDateString("en-ZA", { day: "numeric", month: "long", year: "numeric" });

export function kpiRows(stats) {
  const k = stats.kpis;
  return [
    ["Total website visits (page views)", k.total_visits],
    ["Unique visitors (anonymous sessions)", k.unique_visitors],
    ["Total calculator runs", k.calculator_runs],
    ["Visitor-to-user activation rate", `${k.activation_rate}%`],
    ["Visitors who ran the calculator", k.activated_visitors],
    ["Top-Up mode usage (fuel already in tank)", `${k.topup_usage}%`],
    ["Older-vehicle / high-mileage mode usage", `${k.older_vehicle_usage}%`],
    ["Mid-Trip mode usage", `${k.mid_trip_usage}%`],
  ];
}

function breakdownRows(stats) {
  const b = stats.breakdown;
  const label = { modern: "Modern / well-maintained", older: "Older vehicle (10+ yrs)", worn: "High mileage / heavy load",
    highway: "Highway", mixed: "Mixed", city: "City / traffic", l100: "L/100km", kml: "km/L" };
  return [
    ...Object.entries(b.vehicle_condition).map(([k, v]) => ["Vehicle condition", label[k], `${v}%`]),
    ...Object.entries(b.driving_environment).map(([k, v]) => ["Driving environment", label[k], `${v}%`]),
    ...Object.entries(b.unit_used).map(([k, v]) => ["Consumption unit", label[k], `${v}%`]),
  ];
}

/** Multi-sheet Excel workbook: "KPI Summary" + "Daily Usage & Feature Breakdown". */
export async function downloadStatsXlsx(stats) {
  const XLSX = await import("xlsx");
  const wb = XLSX.utils.book_new();

  const summary = [
    ["iammasterheavenly (Pty) Ltd — Usage & Traction Report"],
    [`Period: ${RANGE_LABEL[stats.range]}`, `Generated: ${fmtDate()}`],
    [],
    ["Metric", "Value"],
    ...kpiRows(stats),
    [],
    ["App / feature", "Uses", "Unique visitors", "Uses (last 7 days)", "Last used (UTC)"],
    ...(stats.apps || []).map((x) => [x.name, x.uses, x.unique_sessions, x.uses_7d, x.last_used || "—"]),
    [],
    ["Top pages", "Visits"],
    ...stats.breakdown.top_pages.map((p) => [p.path, p.visits]),
  ];
  const ws1 = XLSX.utils.aoa_to_sheet(summary);
  ws1["!cols"] = [{ wch: 44 }, { wch: 22 }];
  XLSX.utils.book_append_sheet(wb, ws1, "KPI Summary");

  const daily = [
    ["Date", "Website visits", "Calculator runs", "Top-Up runs", "Older-vehicle runs", "Mid-Trip runs"],
    ...stats.daily.map((d) => [d.date, d.visits, d.runs, d.topup, d.older, d.mid]),
    [],
    ["Feature", "Option", "Share of calculator runs"],
    ...breakdownRows(stats),
  ];
  const ws2 = XLSX.utils.aoa_to_sheet(daily);
  ws2["!cols"] = [{ wch: 22 }, { wch: 26 }, { wch: 24 }, { wch: 12 }, { wch: 18 }, { wch: 14 }];
  XLSX.utils.book_append_sheet(wb, ws2, "Daily Usage & Feature Breakdown");

  XLSX.writeFile(wb, `iammasterheavenly-stats-${stats.range}-${stamp()}.xlsx`);
}

async function loadPdf() {
  const [{ jsPDF }, { autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
  return { jsPDF, autoTable };
}

function header(doc, title, subtitle) {
  const w = doc.internal.pageSize.getWidth();
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, w, 26, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.text("iammasterheavenly (Pty) Ltd", 14, 12);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text("Enterprise No. 2026/716018/07 · Brakpan, Gauteng, South Africa", 14, 19);
  doc.setTextColor(...NAVY);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  doc.text(title, 14, 40);
  if (subtitle) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(...GREY);
    doc.text(subtitle, 14, 47);
  }
}

function band(doc) {
  const w = doc.internal.pageSize.getWidth();
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, w, 26, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.text("iammasterheavenly (Pty) Ltd", 14, 12);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text("Enterprise No. 2026/716018/07 · Brakpan, Gauteng, South Africa", 14, 19);
}

function footers(doc, label, skipFirst = false) {
  const n = doc.getNumberOfPages();
  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();
  for (let i = skipFirst ? 2 : 1; i <= n; i++) {
    doc.setPage(i);
    doc.setDrawColor(...GOLD);
    doc.line(14, h - 14, w - 14, h - 14);
    doc.setFontSize(8);
    doc.setTextColor(...GREY);
    doc.text(`© 2026 iammasterheavenly (Pty) Ltd. All rights reserved. · ${label}`, 14, h - 8);
    doc.text(`Page ${i} of ${n}`, w - 14, h - 8, { align: "right" });
  }
}

const tableTheme = {
  headStyles: { fillColor: NAVY, textColor: 255, fontStyle: "bold" },
  alternateRowStyles: { fillColor: [243, 245, 248] },
  styles: { fontSize: 9, cellPadding: 2.2 },
  margin: { left: 14, right: 14, top: 34, bottom: 20 },
  // Tables that continue onto a new page get the branded header band there too.
  didDrawPage: (data) => { if (data.pageNumber > 1) band(data.doc); },
};

/** Branded research & traction report (PDF). */
export async function downloadStatsPdf(stats) {
  const { jsPDF, autoTable } = await loadPdf();
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  header(doc, "Research & Traction Report", `Fuel & Distance Calculator and website usage · ${RANGE_LABEL[stats.range]} · generated ${fmtDate()}`);

  autoTable(doc, { ...tableTheme, startY: 54, head: [["Key metric", "Value"]], body: kpiRows(stats), columnStyles: { 1: { halign: "right" } } });
  autoTable(doc, { ...tableTheme, startY: doc.lastAutoTable.finalY + 8, head: [["App / feature", "Uses", "Unique visitors", "Last 7 days"]],
    body: (stats.apps || []).map((x) => [x.name, x.uses, x.unique_sessions, x.uses_7d]) });
  autoTable(doc, { ...tableTheme, startY: doc.lastAutoTable.finalY + 8, head: [["Feature", "Option", "Share of runs"]], body: breakdownRows(stats), columnStyles: { 2: { halign: "right" } } });
  autoTable(doc, {
    ...tableTheme, startY: doc.lastAutoTable.finalY + 8,
    head: [["Date", "Visits", "Calculator runs", "Top-Up", "Older vehicle", "Mid-Trip"]],
    body: stats.daily.map((d) => [d.date, d.visits, d.runs, d.topup, d.older, d.mid]),
  });
  const y = doc.lastAutoTable.finalY + 8;
  doc.setFontSize(8);
  doc.setTextColor(...GREY);
  doc.text(doc.splitTextToSize("Method: anonymous, POPIA-friendly analytics. No IP addresses, location or personal information are collected; visitors are counted by a random per-tab session ID. Activation rate = share of unique visitors who ran at least one calculation.", 182), 14, Math.min(y, 270));
  footers(doc, "Research & Traction Report");
  doc.save(`iammasterheavenly-traction-report-${stats.range}-${stamp()}.pdf`);
}

/** Multi-page A4 business plan with live traction figures. */
export async function downloadBusinessPlanPdf(profile, stats) {
  const { jsPDF, autoTable } = await loadPdf();
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const textW = W - 28;

  // --- Cover page ---
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, W, H, "F");
  doc.setFillColor(...GOLD);
  doc.rect(0, 118, W, 2, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(28);
  doc.text(doc.splitTextToSize(profile.company_name, textW), 14, 80);
  doc.setFontSize(18);
  doc.setTextColor(222, 196, 120);
  doc.text("Business Plan", 14, 105);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text(doc.splitTextToSize(profile.tagline || "", textW), 14, 134);
  doc.text(`${profile.founder_title}: ${profile.founder}`, 14, 160);
  doc.text(`${profile.location}`, 14, 167);
  doc.text(`Enterprise No. ${profile.enterprise_no}`, 14, 174);
  doc.text(`Updated ${fmtDate()} · includes live traction data`, 14, 181);
  doc.setFontSize(9);
  doc.text(`${profile.website}  ·  ${profile.contact}`, 14, H - 20);

  // --- Content pages ---
  let y = 0;
  const newPage = (title) => { doc.addPage(); header(doc, title); y = 52; };
  const ensure = (needed) => { if (y + needed > H - 22) { doc.addPage(); band(doc); y = 36; } };
  const h2 = (t) => { ensure(16); doc.setFont("helvetica", "bold"); doc.setFontSize(12.5); doc.setTextColor(...NAVY); doc.text(t, 14, y); doc.setDrawColor(...GOLD); doc.line(14, y + 2, W - 14, y + 2); y += 9; };
  const para = (t) => {
    if (!t) return;
    doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.setTextColor(34, 34, 34);
    for (const line of doc.splitTextToSize(String(t), textW)) { ensure(6); doc.text(line, 14, y); y += 5.2; }
    y += 3;
  };
  const bullets = (items) => {
    doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.setTextColor(34, 34, 34);
    for (const it of items.filter(Boolean)) {
      const lines = doc.splitTextToSize(String(it), textW - 6);
      ensure(lines.length * 5.2 + 1);
      doc.setTextColor(...GOLD); doc.text("•", 15, y); doc.setTextColor(34, 34, 34);
      lines.forEach((l, i) => doc.text(l, 20, y + i * 5.2));
      y += lines.length * 5.2 + 1.5;
    }
    y += 3;
  };

  newPage("1. Executive Summary");
  para(profile.executive_summary);
  h2("Mission"); para(profile.mission);
  h2("Company profile");
  autoTable(doc, {
    ...tableTheme, startY: y, theme: "plain",
    body: [["Company", profile.company_name], ["Enterprise No.", profile.enterprise_no], ["Location", profile.location],
      [profile.founder_title, profile.founder], ["Website", profile.website], ["Contact", profile.contact]],
    columnStyles: { 0: { fontStyle: "bold", cellWidth: 40, textColor: NAVY } },
  });
  y = doc.lastAutoTable.finalY + 8;
  h2("Target market"); para(profile.market);

  newPage("2. Live Traction");
  para(`Live figures from our anonymous website analytics (${RANGE_LABEL[stats.range]}, generated ${fmtDate()}).`);
  autoTable(doc, { ...tableTheme, startY: y, head: [["Key metric", "Value"]], body: kpiRows(stats), columnStyles: { 1: { halign: "right" } } });
  y = doc.lastAutoTable.finalY + 8;
  autoTable(doc, { ...tableTheme, startY: y, head: [["Calculator feature", "Option", "Share of runs"]], body: breakdownRows(stats), columnStyles: { 2: { halign: "right" } } });
  y = doc.lastAutoTable.finalY + 8;
  const last = stats.daily.slice(-14);
  if (last.length) {
    autoTable(doc, { ...tableTheme, startY: y, head: [["Date", "Visits", "Calculator runs"]], body: last.map((d) => [d.date, d.visits, d.runs]) });
    y = doc.lastAutoTable.finalY + 8;
  }

  newPage("3. Product Portfolio");
  for (const p of profile.products || []) {
    ensure(14);
    doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.setTextColor(...NAVY); doc.text(p.name, 14, y); y += 6;
    para(p.description);
  }

  newPage("4. Technology & Qualifications");
  h2("Technical stack"); para(profile.tech_stack);
  h2("Qualifications"); para(profile.qualifications);

  newPage("5. Services & Business Model");
  h2("Services"); bullets(profile.services || []);
  h2("B2B SaaS & white-label licensing"); para(profile.licensing_model);
  h2("Goals for the next 12 months"); para(profile.goals);

  footers(doc, "Business Plan · Confidential", true);
  doc.save(`iammasterheavenly-business-plan-${stamp()}.pdf`);
}
