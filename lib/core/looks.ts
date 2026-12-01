// Which look to draw. A club has one look, stored in clubs.theme. Before a
// club goes live (demo mode: its preview site with made-up members) anyone can
// try every template in the club's own colors from the bar at the top, and an
// officer can keep one with "Use this look". The try-out lives in a cookie on
// that phone only; nothing changes for anyone else until an officer keeps it.
import type { Club } from "../db/schema";
import type { Theme } from "./theme";
import { TEMPLATES, templateFor } from "./templates";

export type Look = { label: string; skin: string };

/** Templates offered on a club's preview, in the club's own colors. Empty once the club is live. */
export const looksFor = (club: Pick<Club, "settings">): Look[] =>
  club.settings.demo ? TEMPLATES.map((t) => ({ label: t.label, skin: t.skin })) : [];
export const lookCookie = (slug: string) => `look_${slug}`;

/** The look to draw: the template tried on this phone, else the club's own stored look. */
export function effectiveTheme(club: Pick<Club, "settings" | "theme">, picked?: string): Theme {
  // A theme stored under a look that has since been retired is redrawn as Harbour, keeping the club's mark.
  const own = templateFor(club.theme.skin) ? club.theme : TEMPLATES[0].build(club.theme);
  if (!picked || !club.settings.demo || picked === own.skin) return own;
  return templateFor(picked)?.build(club.theme) ?? own;
}
