// Templates: every look any club can use. A template is a recipe that takes a
// club's mark (its burgee colors and shape) and returns the tokens its skin
// reads. A club stores one finished theme in clubs.theme; its skin names the
// template it came from. Recolouring happens here, in the backend, with a
// contrast check, so no officer ever chooses a hex value.
//
// The mixing partners below were set so that MRBYC's burgee (blue #253D95,
// yellow #F8D50D) gives back exactly the looks drawn for it by hand; another
// club gets the same treatment tinted from its own colors.
import type { Skin, Theme } from "./theme";

export type Mark = Pick<Theme, "burgee" | "burgeeStyle">;
export type Template = { skin: Skin; label: string; blurb: string; build: (m: Mark) => Theme };

// Color arithmetic
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a: number[]) => "#" + a.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("").toUpperCase();
/** Move `from` toward `to` by t (0 keeps `from`, 1 gives `to`). */
export const mix = (from: string, to: string, t: number) => { const a = rgb(from), b = rgb(to); return hex(a.map((v, i) => v + (b[i] - v) * t)); };
export const luminance = (h: string) => {
  const [r, g, b] = rgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a: string, b: string) => { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
/** Darken a color step by step until it reads on `bg` at the given ratio. */
export const readable = (c: string, bg: string, ratio = 4.5) => { let t = 0, o = c.toUpperCase(); while (contrast(o, bg) < ratio && t < 1) { t += 0.05; o = mix(c, "#000000", t); } return o; };
/** Text color that sits on a fill: the paper color or near-black, whichever reads better. */
const on = (fill: string, light = "#FFFFFF", dark = "#111111") => (contrast(fill, light) >= contrast(fill, dark) ? light : dark);

/** The club's burgee read as three roles: its darkest color, its brightest, and a third if it has one. */
export function burgeeRoles(burgee: Theme["burgee"]) {
  const cols = [...new Set(burgee.map((c) => c.toUpperCase()))].filter((c) => luminance(c) < 0.85 && luminance(c) > 0.003);
  const byLight = cols.sort((a, b) => luminance(a) - luminance(b));
  const dark = byLight[0] ?? "#1B2B5E";
  const bright = byLight.length > 1 ? byLight[byLight.length - 1] : dark;
  const third = byLight.length > 2 ? byLight[1] : undefined;
  return { dark, bright, third };
}

const caslon = "'Libre Caslon Text', Georgia, serif";
const atkinson = "'Atkinson Hyperlegible Next Variable', system-ui, sans-serif";

export const TEMPLATES: Template[] = [
  {
    skin: "chart", label: "Chart",
    blurb: "The harbor as a paper chart: buff land, shoal-blue water, magenta for what a skipper must not miss.",
    build: (m) => {
      const { dark } = burgeeRoles(m.burgee);
      const brand = readable(dark, "#FFFFFF"), bg = "#FBFAF4";
      return {
        skin: "chart",
        colors: {
          bg, surface: "#FFFFFF", ink: readable(mix(dark, "#111927", 0.5), bg, 7), muted: readable(mix(dark, "#75795B", 0.5), bg), line: "#8FA7BF",
          brand, onBrand: on(brand), accent: "#A3195B", onAccent: "#FFFFFF", wash: "#D4E6EF", wash2: "#F1E6BE",
        },
        fonts: { display: caslon, body: atkinson }, radius: "2px", ...mark(m),
      };
    },
  },
  {
    skin: "burgee", label: "Burgee",
    blurb: "The club's own colors at full strength, with its initials flown in signal flags.",
    build: (m) => {
      const { dark, bright } = burgeeRoles(m.burgee);
      const brand = readable(dark, "#FFFFFF");
      return {
        skin: "burgee",
        colors: {
          bg: "#FFFFFF", surface: "#FFFFFF", ink: readable(mix(dark, "#020610", 0.6), "#FFFFFF", 7), muted: readable(mix(dark, "#63635F", 0.5), "#FFFFFF"),
          line: mix(dark, "#F2F5FA", 0.8), brand, onBrand: on(brand), accent: brand, onAccent: on(brand),
          wash: mix(bright, "#FFF5B9", 0.95), wash2: mix(dark, "#F2F5FC", 0.95), highlight: bright, onHighlight: on(bright, "#FFFFFF", readable(mix(dark, "#020610", 0.6), "#FFFFFF", 7)),
        },
        fonts: { display: "'Young Serif', Georgia, serif", body: atkinson }, radius: "8px", ...mark(m), hoist: true,
      };
    },
  },
  {
    skin: "log", label: "Log",
    blurb: "The week as a ship's log: ruled lines, a red margin, entries typed in, the urgent ones highlighted.",
    build: (m) => {
      const { dark, bright } = burgeeRoles(m.burgee);
      const brand = readable(dark, "#FFFFFF"), bg = "#FBF8EF";
      return {
        skin: "log",
        colors: {
          bg, surface: "#FFFDF7", ink: readable(mix(dark, "#1A1A02", 0.55), bg, 7), muted: readable(mix(dark, "#8D855F", 0.5), bg), line: "#BFD0E0",
          brand, onBrand: on(brand), accent: "#B3261E", onAccent: "#FFFFFF", wash: mix(bright, "#FDF9F0", 0.55), wash2: "#EEF3F8",
        },
        fonts: { display: "'Zilla Slab', Georgia, serif", body: atkinson, mono: "'Courier Prime', 'Courier New', monospace" }, radius: "0px", ...mark(m),
      };
    },
  },
  {
    skin: "signal", label: "Signal",
    blurb: "Borrowed from code flags: flat colors, heavy black edges, wide letters you can read from the far dock.",
    build: (m) => {
      const { dark, bright, third } = burgeeRoles(m.burgee);
      const accent = third ?? "#E4002B";
      return {
        skin: "signal",
        colors: {
          bg: "#FFFFFF", surface: "#FFFFFF", ink: "#000000", muted: "#3D3D3D", line: "#000000",
          brand: dark, onBrand: on(dark), accent, onAccent: on(accent), wash: bright, wash2: "#F1F1F1",
        },
        fonts: { display: "'Archivo Variable', system-ui, sans-serif", body: "'Archivo Variable', system-ui, sans-serif" }, radius: "0px", ...mark(m),
      };
    },
  },
  {
    skin: "commodore", label: "Commodore",
    blurb: "Night outside, ivory inside: the club's color taken deep with brass for the public face, ivory paper once a member is in.",
    build: (m) => {
      const { dark } = burgeeRoles(m.burgee);
      const night = mix(dark, "#000405", 0.7), paper = "#F6F2E8";
      return {
        skin: "commodore",
        colors: {
          bg: paper, surface: "#FFFDF8", ink: night, muted: readable(mix(dark, "#777353", 0.5), paper), line: "#CFC8B6",
          brand: night, onBrand: paper, accent: "#7C6220", onAccent: paper, wash: "#EFE9D9", wash2: "#EFE9D9",
          trim: "#C8A96A", warn: "#A8402B",
        },
        fonts: { display: "'Marcellus', 'Optima', 'Palatino Linotype', Georgia, serif", body: "'Jost Variable', system-ui, sans-serif" }, radius: "0px", ...mark(m),
      };
    },
  },
];

// The club's mark travels with it into every template; only a club that has its
// own drawn burgee (MRBYC's swoosh) carries a style other than the plain pennant.
const mark = (m: Mark): Mark => ({ burgee: m.burgee, ...(m.burgeeStyle ? { burgeeStyle: m.burgeeStyle } : {}) });

export const templateFor = (skin: string) => TEMPLATES.find((t) => t.skin === skin);
