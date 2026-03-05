// ─────────────────────────────────────────────────────────────
//  EXCEL EXPORT UTILITY  –  TIU-DSA
//  Uses SheetJS (xlsx) — install: npm install xlsx
//  Generates a formatted .xlsx file of all member data
// ─────────────────────────────────────────────────────────────
import * as XLSX from "xlsx";

const TRACKS = ["Excel", "SQL", "Power BI", "Tableau"];

function scoreOf(progress) {
  const pts = { Completed: 3, "In Progress": 1, "Not Started": 0 };
  return TRACKS.reduce((s, t) => s + (pts[progress?.[t]] || 0), 0);
}

/**
 * exportMembersToExcel(members)
 *
 * Creates and auto-downloads a beautifully formatted .xlsx file.
 * Call this from your Admin panel "Export" button.
 */
export function exportMembersToExcel(members) {
  // ── Sheet 1: Full Member Roster ──────────────────────────────
  const rosterRows = members.map((m, i) => ({
    "#":           i + 1,
    Name:          m.name || "",
    "Student ID":  m.studentId || "",
    Email:         m.email || "",
    Major:         m.major || "",
    Role:          m.role || "Member",
    Joined:        m.joined || "",
    Payment:       m.payment || "Pending",
    Excel:         m.progress?.Excel || "Not Started",
    SQL:           m.progress?.SQL || "Not Started",
    "Power BI":    m.progress?.["Power BI"] || "Not Started",
    Tableau:       m.progress?.Tableau || "Not Started",
    Score:         scoreOf(m.progress),
  }));

  // ── Sheet 2: Payment Summary ─────────────────────────────────
  const confirmed = members.filter((m) => m.payment === "Confirmed");
  const pending   = members.filter((m) => m.payment === "Pending");
  const paymentRows = [
    { Status: "Confirmed", Count: confirmed.length, "Total Fees (¥)": confirmed.length * 3500 },
    { Status: "Pending",   Count: pending.length,   "Total Fees (¥)": 0 },
    { Status: "TOTAL",     Count: members.length,   "Total Fees (¥)": confirmed.length * 3500 },
  ];

  // ── Sheet 3: Progress Leaderboard ────────────────────────────
  const sorted = [...members].sort((a, b) => scoreOf(b.progress) - scoreOf(a.progress));
  const leaderRows = sorted.map((m, i) => ({
    Rank:       i + 1,
    Name:       m.name || "",
    "Student ID": m.studentId || "",
    Excel:      m.progress?.Excel || "Not Started",
    SQL:        m.progress?.SQL || "Not Started",
    "Power BI": m.progress?.["Power BI"] || "Not Started",
    Tableau:    m.progress?.Tableau || "Not Started",
    "Total Score": scoreOf(m.progress),
    "Max Possible": 12,
    "Completion %": Math.round((scoreOf(m.progress) / 12) * 100) + "%",
  }));

  // ── Build workbook ───────────────────────────────────────────
  const wb = XLSX.utils.book_new();

  const ws1 = XLSX.utils.json_to_sheet(rosterRows);
  const ws2 = XLSX.utils.json_to_sheet(paymentRows);
  const ws3 = XLSX.utils.json_to_sheet(leaderRows);

  // Column widths (wch = characters wide)
  ws1["!cols"] = [
    { wch: 4 }, { wch: 22 }, { wch: 12 }, { wch: 28 }, { wch: 26 },
    { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 14 }, { wch: 14 },
    { wch: 14 }, { wch: 14 }, { wch: 8 },
  ];
  ws2["!cols"] = [{ wch: 14 }, { wch: 8 }, { wch: 16 }];
  ws3["!cols"] = [
    { wch: 6 }, { wch: 22 }, { wch: 12 }, { wch: 14 }, { wch: 14 },
    { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 14 },
  ];

  XLSX.utils.book_append_sheet(wb, ws1, "Member Roster");
  XLSX.utils.book_append_sheet(wb, ws2, "Payment Summary");
  XLSX.utils.book_append_sheet(wb, ws3, "Leaderboard");

  // ── Download ─────────────────────────────────────────────────
  const date = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `TIU-DSA_Members_${date}.xlsx`);
}

/**
 * importMembersFromExcel(file) → Promise<member[]>
 *
 * Reads an uploaded .xlsx file (Member Roster sheet only).
 * Returns array of member objects ready to save to Firestore.
 */
export async function importMembersFromExcel(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const wb   = XLSX.read(data, { type: "array" });
        const ws   = wb.Sheets["Member Roster"];
        if (!ws) throw new Error("Sheet 'Member Roster' not found in file.");

        const rows = XLSX.utils.sheet_to_json(ws);
        const members = rows.map((r) => ({
          id:        r["Student ID"] ? `s${r["Student ID"]}` : `id_${Date.now()}`,
          name:      r["Name"]       || "",
          studentId: String(r["Student ID"] || ""),
          email:     r["Email"]      || "",
          major:     r["Major"]      || "",
          role:      r["Role"]       || "Member",
          joined:    r["Joined"]     || new Date().toISOString().slice(0, 10),
          payment:   r["Payment"]    || "Pending",
          progress: {
            Excel:      r["Excel"]      || "Not Started",
            SQL:        r["SQL"]        || "Not Started",
            "Power BI": r["Power BI"]  || "Not Started",
            Tableau:    r["Tableau"]    || "Not Started",
          },
        }));
        resolve(members);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}
