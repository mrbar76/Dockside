// Run by the deploy step: brings an existing MRBYC demo up to date (its look,
// the yearly calendar and dues) if it was created before they existed. Never
// touches a non-demo club.
import { eq } from "drizzle-orm";
import { db, pool } from "./index";
import * as s from "./schema";
import { addMrbycYear, hasMrbycYear } from "./demo-year";
import { addHarborPointPhoto, hasHomePhoto } from "./demo-photo";
import { templateFor } from "../core/templates";

// MRBYC's real burgee: yellow field, blue swoosh. Demos seeded before Dec 1
// stored a placeholder burgee, and looks now come from the stored theme.
const MRBYC_MARK = { burgee: ["#F8D50D", "#253D95", "#253D95"] as [string, string, string], burgeeStyle: "swoosh" as const };

async function main() {
  if (process.env.DEMO_MODE !== "true") return;
  const [club] = await db.select().from(s.clubs).where(eq(s.clubs.slug, "mrbyc"));
  if (!club?.settings.demo) return;
  // A look kept later from the preview bar already carries the real burgee, so it stays.
  const b = club.theme.burgee.map((c) => c.toUpperCase());
  if (b.join() !== MRBYC_MARK.burgee.join() || club.theme.burgeeStyle !== "swoosh" || !templateFor(club.theme.skin)) {
    console.log(`demo-upgrade: MRBYC look before repair: ${JSON.stringify(club.theme)}`);
    await db.update(s.clubs).set({ theme: templateFor("harbour")!.build(MRBYC_MARK) }).where(eq(s.clubs.id, club.id));
    console.log("demo-upgrade: MRBYC look rebuilt as Harbour from its real burgee");
  }
  // MRBYC was founded in 1913 (Avi, Dec 1); its dateline shows it.
  if (!club.settings.founded) {
    club.settings = { ...club.settings, founded: 1913 };
    await db.update(s.clubs).set({ settings: club.settings }).where(eq(s.clubs.id, club.id));
    console.log("demo-upgrade: MRBYC demo founded 1913");
  }
  const [hp] = await db.select().from(s.clubs).where(eq(s.clubs.slug, "harbor-point"));
  // Looks retired on Dec 1 (Chart, Burgee, Log, Signal, Commodore): Harbor Point moves to Ensign.
  if (hp?.settings.demo && !templateFor(hp.theme.skin)) {
    console.log(`demo-upgrade: Harbor Point look before move: ${JSON.stringify(hp.theme)}`);
    await db.update(s.clubs).set({ theme: templateFor("ensign")!.build(hp.theme) }).where(eq(s.clubs.id, hp.id));
    console.log("demo-upgrade: Harbor Point look rebuilt as Ensign");
  }
  // The made-up Harbor Point demo carries a founding year, so its dateline shows.
  if (hp?.settings.demo && !hp.settings.founded) {
    await db.update(s.clubs).set({ settings: { ...hp.settings, founded: 1952 } }).where(eq(s.clubs.id, hp.id));
    console.log("demo-upgrade: Harbor Point demo founded 1952");
  }
  // The Harbor Point demo gets its generated home photograph once (Avi, Dec 1). An officer's own photo stays.
  if (hp?.settings.demo && !(await hasHomePhoto(hp.id))) {
    await addHarborPointPhoto(hp.id, hp.name);
    console.log("demo-upgrade: Harbor Point demo home photo added");
  }
  if (await hasMrbycYear(club.id)) return;
  await db.update(s.clubs).set({ settings: { ...club.settings, duesRule: { dueMonthDay: "03-01", lateFeePct: 20, lapseMonthDay: "04-01" }, fees: { ...club.settings.fees!, treasurer: "the Treasurer" } } }).where(eq(s.clubs.id, club.id));
  const r = await addMrbycYear(club.id, club.timezone);
  console.log(`demo-upgrade: MRBYC calendar (${r.events} events) and ${r.bills} dues bills added`);
}
main().then(() => pool.end(), (e) => { console.error(e); pool.end(); process.exit(1); });
