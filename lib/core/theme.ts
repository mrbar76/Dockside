// A club's look lives in data, not code. Three levels of difference:
//   1. tokens  - colors, type, corner radius (this file)
//   2. skin    - a named layout treatment in app/skins.css
//   3. custom  - a separate front end reading /api/v1 (same core underneath)
import type { CSSProperties } from "react";

export type Skin = "chart" | "signal" | "burgee" | "log" | "commodore";

export type Theme = {
  skin: Skin;
  colors: {
    bg: string; surface: string; ink: string; muted: string; line: string;
    brand: string; onBrand: string; accent: string; onAccent: string; wash: string; wash2: string;
    trim?: string; // the bright metal drawn on the brand ground (lines, markers, the burgee ring)
    warn?: string; // warnings and errors, for a look that keeps its accent for other things
    highlight?: string; onHighlight?: string; // the burgee's brightest color, used as a flat fill (the Burgee template)
  };
  fonts: { display: string; body: string; mono?: string };
  radius: string;
  burgee: [string, string, string]; // field, device, hoist stripe
  burgeeStyle?: "pennant" | "swoosh"; // swoosh: the club's own mark, a band sweeping to the fly
  hoist?: boolean; // string the club's initials in code flags under the masthead
};

export type ClubSettings = {
  place: string;
  noaaStation?: string;
  nwsPoint?: [number, number]; // lat, lng for the National Weather Service wind forecast
  vhf?: string; // radio channel the club monitors, e.g. "VHF 9"
  address?: string;
  founded?: number; // the year the club was founded; shown as "Est. 1938" where a look has a dateline. Unset shows nothing.
  contactEmail?: string;
  // Membership: what the paper form asks for, kept as data so each club differs.
  fees?: { initiation: number; dues: number; payTo?: string; mailTo?: string; treasurer?: string };
  duesRule?: { dueMonthDay: string; lateFeePct: number; lapseMonthDay?: string }; // e.g. "03-01", 20, "04-01"
  committees?: string[];
  residency?: string; // e.g. "the Town of Greenwich"
  sponsorRequired?: boolean;
  proofsRequired?: number;
  slipNote?: string; // e.g. the dock wait list is kept by the town, not the club
  demo?: boolean;
};

export function themeVars(t: Theme): CSSProperties {
  return {
    "--bg": t.colors.bg, "--surface": t.colors.surface, "--ink": t.colors.ink, "--muted": t.colors.muted,
    "--line": t.colors.line, "--brand": t.colors.brand, "--on-brand": t.colors.onBrand,
    "--accent": t.colors.accent, "--on-accent": t.colors.onAccent, "--wash": t.colors.wash, "--wash2": t.colors.wash2,
    ...(t.colors.trim ? { "--trim": t.colors.trim } : {}), ...(t.colors.warn ? { "--warn": t.colors.warn } : {}),
    "--font-display": t.fonts.display, "--font-body": t.fonts.body, "--font-mono": t.fonts.mono ?? "ui-monospace, monospace", "--radius": t.radius,
    ...(t.colors.highlight ? { "--highlight": t.colors.highlight, "--on-highlight": t.colors.onHighlight ?? t.colors.ink } : {}),
  } as CSSProperties;
}

// Words that name what kind of club it is. A look that sets the name as a
// wordmark over a dateline splits it before the first of these:
// "Mianus River" over "Boat & Yacht Club". The split is made only when the
// name ends with what it is (Club, Association...); otherwise it stays whole.
const KIND = /\s(?=(?:Boat|Yacht|Sailing|Rowing|Racing|Cruising|Boating|Canoe|Kayak|Corinthian|Power Squadron|Marina|Club|Association)\b)/;
export function nameParts(name: string): { lead: string; kind: string } {
  const i = name.search(KIND);
  const ends = /\b(?:Club|Association|Squadron|Marina)$/.test(name);
  return i > 0 && ends ? { lead: name.slice(0, i), kind: name.slice(i + 1) } : { lead: name, kind: "" };
}
