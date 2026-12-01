import { describe, expect, it } from "vitest";
import { contrast, TEMPLATES, templateFor } from "../lib/core/templates";
import { effectiveTheme, looksFor } from "../lib/core/looks";
import type { Theme } from "../lib/core/theme";

const mrbyc = { burgee: ["#F8D50D", "#253D95", "#253D95"] as Theme["burgee"], burgeeStyle: "swoosh" as const };
const harbor = { burgee: ["#FFD100", "#0057B8", "#E4002B"] as Theme["burgee"] };
const harbour = templateFor("harbour")!.build(mrbyc);

describe("templates", () => {
  it("are the three looks chosen on Dec 1", () => {
    expect(TEMPLATES.map((t) => t.skin)).toEqual(["harbour", "evening", "ensign"]);
  });

  it("use the club's own colors where the design puts them", () => {
    expect(harbour.colors.accent).toBe("#253D95");
    expect(templateFor("evening")!.build(mrbyc).colors.accent).toBe("#F8D50D");
    const ensign = templateFor("ensign")!.build(harbor).colors;
    expect([ensign.brand, ensign.highlight]).toEqual(["#0057B8", "#FFD100"]);
  });

  it("keep text readable for any club's colors", () => {
    const burgees: Theme["burgee"][] = [mrbyc.burgee, harbor.burgee, ["#FFFFFF", "#C8372D", "#1F5A3E"], ["#F2C500", "#F28C00", "#F2C500"], ["#7FD3F5", "#FFFFFF", "#7FD3F5"], ["#000000", "#FFFFFF", "#000000"]];
    for (const burgee of burgees) for (const t of TEMPLATES) {
      const c = t.build({ burgee }).colors;
      expect(contrast(c.ink, c.bg), `${t.skin} ink ${burgee}`).toBeGreaterThanOrEqual(7);
      expect(contrast(c.muted, c.bg), `${t.skin} muted ${burgee}`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(c.onBrand, c.brand), `${t.skin} on brand ${burgee}`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(c.onAccent, c.accent), `${t.skin} on accent ${burgee}`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(c.accent, c.bg), `${t.skin} accent on page ${burgee}`).toBeGreaterThanOrEqual(4.5);
      if (c.highlight) expect(contrast(c.onHighlight!, c.highlight), `${t.skin} on highlight ${burgee}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("keep a club's own drawn mark, and give everyone else the plain pennant", () => {
    for (const t of TEMPLATES) {
      expect(t.build(mrbyc).burgeeStyle).toBe("swoosh");
      expect(t.build(harbor).burgeeStyle).toBeUndefined();
    }
  });

  it("offer the looks only before a club goes live, and draw the stored look unless one is tried", () => {
    const club = { settings: { place: "x", demo: true }, theme: harbour };
    expect(looksFor(club).map((l) => l.skin)).toEqual(["harbour", "evening", "ensign"]);
    expect(effectiveTheme(club)).toBe(harbour);
    expect(effectiveTheme(club, "harbour")).toBe(harbour);
    expect(effectiveTheme(club, "ensign").skin).toBe("ensign");
    expect(effectiveTheme(club, "nonsense")).toBe(harbour);
    const live = { ...club, settings: { place: "x" } };
    expect(looksFor(live)).toEqual([]);
    expect(effectiveTheme(live, "ensign")).toBe(harbour);
  });

  it("redraw a theme stored under a retired look as Harbour, keeping the mark", () => {
    const old = { ...harbour, skin: "chart" } as unknown as Theme;
    const t = effectiveTheme({ settings: { place: "x" }, theme: old });
    expect(t.skin).toBe("harbour");
    expect(t.burgeeStyle).toBe("swoosh");
  });
});
