// Templates: every look any club can use. A template is a recipe that takes a
// club's mark (its burgee colors and shape) and returns the tokens its skin
// reads. A club stores one finished theme in clubs.theme; its skin names the
// template it came from. Recolouring happens here, in the backend, with a
// contrast check, so no officer ever chooses a hex value.
//
// Three looks (Avi, Dec 1): Harbour (light, photo-led), Evening (the clubhouse
// after dark) and Ensign (the burgee as flat fields of color). Each takes the
// club's colors in one or two places only; everything else is fixed, so a club
// with awkward colors still gets a finished site.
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
/** Lighten a color step by step until it reads on a dark `bg`. */
export const glowing = (c: string, bg: string, ratio = 4.5) => { let t = 0, o = c.toUpperCase(); while (contrast(o, bg) < ratio && t < 1) { t += 0.05; o = mix(c, "#FFFFFF", t); } return o; };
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

const geist = "'Geist Variable', 'Helvetica Neue', Arial, system-ui, sans-serif";
const newsreader = "'Newsreader Variable', Georgia, 'Times New Roman', serif";
const mono = "ui-monospace, 'SF Mono', Menlo, monospace";

export const TEMPLATES: Template[] = [
  {
    skin: "harbour", label: "Harbour",
    blurb: "The club's own photograph and plain, confident type. White paper, the club's color used once.",
    build: (m) => {
      const { dark } = burgeeRoles(m.burgee);
      const brand = readable(dark, "#FFFFFF");
      const ink = readable(mix(dark, "#0B0E14", 0.78), "#FFFFFF", 12);
      return {
        skin: "harbour",
        colors: {
          bg: "#FFFFFF", surface: "#FFFFFF", ink, muted: readable(mix(ink, "#8A8F98", 0.55), "#FFFFFF"), line: mix(ink, "#FFFFFF", 0.88),
          brand, onBrand: on(brand), accent: brand, onAccent: on(brand), wash: mix(dark, "#FFFFFF", 0.93), wash2: mix(ink, "#FFFFFF", 0.96),
          warn: "#B42318",
        },
        fonts: { display: geist, body: geist, mono }, radius: "999px", ...mark(m),
      };
    },
  },
  {
    skin: "evening", label: "Evening",
    blurb: "The clubhouse after dark: the club's color taken deep, a serif headline, its brightest color as the only light.",
    build: (m) => {
      const { dark, bright } = burgeeRoles(m.burgee);
      const night = mix(dark, "#04060A", 0.8), paper = "#EEEAE1";
      const light = glowing(bright === dark ? "#D9B95B" : bright, night, 5.5);
      return {
        skin: "evening",
        colors: {
          bg: night, surface: mix(night, paper, 0.05), ink: paper, muted: mix(paper, night, 0.36), line: mix(paper, night, 0.84),
          brand: light, onBrand: on(light), accent: light, onAccent: on(light), wash: mix(night, paper, 0.07), wash2: mix(night, paper, 0.04),
          trim: light, warn: glowing("#E5484D", night, 4.5),
        },
        fonts: { display: newsreader, body: geist, mono }, radius: "0px", ...mark(m),
      };
    },
  },
  {
    skin: "ensign", label: "Ensign",
    blurb: "Swiss and graphic: the burgee as one big field of color, heavy type, black on white for everything else.",
    build: (m) => {
      const { dark, bright, third } = burgeeRoles(m.burgee);
      const second = bright === dark ? (third ?? "#E4002B") : bright;
      return {
        skin: "ensign",
        colors: {
          bg: "#FFFFFF", surface: "#FFFFFF", ink: "#0E0F11", muted: "#5E626A", line: "#E4E4E4",
          brand: dark, onBrand: on(dark), accent: readable(dark, "#FFFFFF"), onAccent: on(readable(dark, "#FFFFFF")), wash: "#F3F3F2", wash2: "#F8F8F7",
          highlight: second, onHighlight: on(second), warn: "#B42318",
        },
        fonts: { display: geist, body: geist, mono }, radius: "0px", ...mark(m),
      };
    },
  },
];

// The club's mark travels with it into every template; only a club that has its
// own drawn burgee (MRBYC's swoosh) carries a style other than the plain pennant.
const mark = (m: Mark): Mark => ({ burgee: m.burgee, ...(m.burgeeStyle ? { burgeeStyle: m.burgeeStyle } : {}) });

export const templateFor = (skin: string) => TEMPLATES.find((t) => t.skin === skin);
