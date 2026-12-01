import { describe, expect, it } from "vitest";
import { contrast, TEMPLATES, templateFor } from "../lib/core/templates";
import { effectiveTheme, looksFor } from "../lib/core/looks";
import type { Theme } from "../lib/core/theme";

// The looks drawn by hand for the two demo clubs before templates existed.
// Built from each club's burgee, every template must give them back exactly.
const BLUE = "#253D95", YELLOW = "#F8D50D";
const caslon = "'Libre Caslon Text', Georgia, serif";
const atkinson = "'Atkinson Hyperlegible Next Variable', system-ui, sans-serif";
const mrbyc = { burgee: [YELLOW, BLUE, BLUE] as Theme["burgee"], burgeeStyle: "swoosh" as const };
const harbor = { burgee: ["#FFD100", "#0057B8", "#E4002B"] as Theme["burgee"] };
const BEFORE: Record<string, Theme> = {
  chart: { skin: "chart", colors: { bg: "#FBFAF4", surface: "#FFFFFF", ink: "#1B2B5E", muted: "#4D5B78", line: "#8FA7BF", brand: BLUE, onBrand: "#FFFFFF", accent: "#A3195B", onAccent: "#FFFFFF", wash: "#D4E6EF", wash2: "#F1E6BE" },
    fonts: { display: caslon, body: atkinson }, radius: "2px", ...mrbyc },
  burgee: { skin: "burgee", colors: { bg: "#FFFFFF", surface: "#FFFFFF", ink: "#101C45", muted: "#44507A", line: "#C9D0E6", brand: BLUE, onBrand: "#FFFFFF", accent: BLUE, onAccent: "#FFFFFF", wash: "#FFF3B0", wash2: "#E8ECF7", highlight: YELLOW, onHighlight: "#101C45" },
    fonts: { display: "'Young Serif', Georgia, serif", body: atkinson }, radius: "8px", ...mrbyc, hoist: true },
  log: { skin: "log", colors: { bg: "#FBF8EF", surface: "#FFFDF7", ink: "#1F2A44", muted: "#59617A", line: "#BFD0E0", brand: BLUE, onBrand: "#FFFFFF", accent: "#B3261E", onAccent: "#FFFFFF", wash: "#FBE98A", wash2: "#EEF3F8" },
    fonts: { display: "'Zilla Slab', Georgia, serif", body: atkinson, mono: "'Courier Prime', 'Courier New', monospace" }, radius: "0px", ...mrbyc },
  commodore: { skin: "commodore", colors: { bg: "#F6F2E8", surface: "#FFFDF8", ink: "#0B1530", muted: "#4E5874", line: "#CFC8B6", brand: "#0B1530", onBrand: "#F6F2E8", accent: "#7C6220", onAccent: "#F6F2E8", wash: "#EFE9D9", wash2: "#EFE9D9", trim: "#C8A96A", warn: "#A8402B" },
    fonts: { display: "'Marcellus', 'Optima', 'Palatino Linotype', Georgia, serif", body: "'Jost Variable', system-ui, sans-serif" }, radius: "0px", ...mrbyc },
};
const HARBOR_BEFORE: Theme = { skin: "signal", colors: { bg: "#FFFFFF", surface: "#FFFFFF", ink: "#000000", muted: "#3D3D3D", line: "#000000", brand: "#0057B8", onBrand: "#FFFFFF", accent: "#E4002B", onAccent: "#FFFFFF", wash: "#FFD100", wash2: "#F1F1F1" },
  fonts: { display: "'Archivo Variable', system-ui, sans-serif", body: "'Archivo Variable', system-ui, sans-serif" }, radius: "0px", ...harbor };

describe("templates", () => {
  it("give MRBYC back each of its hand-drawn looks from its burgee", () => {
    for (const [skin, theme] of Object.entries(BEFORE)) expect(templateFor(skin)!.build(mrbyc)).toEqual(theme);
  });

  it("give Harbor Point back its Signal look from its burgee", () => {
    expect(templateFor("signal")!.build(harbor)).toEqual(HARBOR_BEFORE);
  });

  it("keep text readable for any club's colors", () => {
    const burgees: Theme["burgee"][] = [["#FFFFFF", "#C8372D", "#1F5A3E"], ["#F2C500", "#F28C00", "#F2C500"], ["#7FD3F5", "#FFFFFF", "#7FD3F5"], ["#000000", "#FFFFFF", "#000000"]];
    for (const burgee of burgees) for (const t of TEMPLATES) {
      const c = t.build({ burgee }).colors;
      expect(contrast(c.ink, c.bg), `${t.skin} ink ${burgee}`).toBeGreaterThanOrEqual(7);
      expect(contrast(c.muted, c.bg), `${t.skin} muted ${burgee}`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(c.onBrand, c.brand), `${t.skin} on brand ${burgee}`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(c.onAccent, c.accent), `${t.skin} on accent ${burgee}`).toBeGreaterThanOrEqual(3);
      if (c.highlight) expect(contrast(c.onHighlight!, c.highlight), `${t.skin} on highlight ${burgee}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("keep a club's own drawn mark, and give everyone else the plain pennant", () => {
    for (const t of TEMPLATES) {
      expect(t.build(mrbyc).burgeeStyle).toBe("swoosh");
      expect(t.build(harbor).burgeeStyle).toBeUndefined();
    }
  });

  it("offer the templates only before a club goes live, and draw the stored look unless one is tried", () => {
    const club = { settings: { place: "x", demo: true }, theme: BEFORE.chart };
    expect(looksFor(club).map((l) => l.skin)).toEqual(TEMPLATES.map((t) => t.skin));
    expect(effectiveTheme(club)).toBe(BEFORE.chart);
    expect(effectiveTheme(club, "chart")).toBe(BEFORE.chart);
    expect(effectiveTheme(club, "log")).toEqual(BEFORE.log);
    expect(effectiveTheme(club, "nonsense")).toBe(BEFORE.chart);
    const live = { ...club, settings: { place: "x" } };
    expect(looksFor(live)).toEqual([]);
    expect(effectiveTheme(live, "log")).toBe(BEFORE.chart);
  });
});

describe("nameParts", () => {
  it("splits the name before the kind of club, or not at all", async () => {
    const { nameParts } = await import("../lib/core/theme");
    expect(nameParts("Mianus River Boat & Yacht Club")).toEqual({ lead: "Mianus River", kind: "Boat & Yacht Club" });
    expect(nameParts("Harbor Point Sailing Club")).toEqual({ lead: "Harbor Point", kind: "Sailing Club" });
    expect(nameParts("Yacht Club of Somewhere")).toEqual({ lead: "Yacht Club of Somewhere", kind: "" });
    expect(nameParts("The Dinghy Society")).toEqual({ lead: "The Dinghy Society", kind: "" });
  });
});
