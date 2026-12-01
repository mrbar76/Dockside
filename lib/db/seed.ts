// Demo data: two clubs with different looks on the same core. Every person,
// event and notice here is made up. Dates are set relative to today.
import { readFileSync } from "node:fs";
import { sql } from "drizzle-orm";
import { db, pool } from "./index";
import * as s from "./schema";
import { templateFor } from "../core/templates";
import { addMrbycYear } from "./demo-year";
import { addHarborPointPhoto } from "./demo-photo";

// A one-page stand-in so every demo document opens. The club uploads the real one.
async function sampleDoc(clubId: string, slug: string, d: { title: string; category: string; membersOnly?: boolean }) {
  const membersOnly = d.membersOnly ?? true;
  const text = `${d.title}\n\nThis is a sample for the demo. The club uploads the real ${d.title.toLowerCase()} here, and members open it from the Documents page.\n`;
  const [f] = await db.insert(s.files).values({ clubId, name: `${d.title}.txt`, type: "text/plain", size: Buffer.byteLength(text), data: Buffer.from(text), membersOnly }).returning({ id: s.files.id });
  return { clubId, title: d.title, category: d.category, membersOnly, url: `/${slug}/files/${f.id}` };
}


// Each demo club keeps its mark (burgee colors, and MRBYC's own swoosh) and a
// template. The theme is built from those, the same way a new club's would be.
const mrbycLook = templateFor("harbour")!.build({ burgee: ["#F8D50D", "#253D95", "#253D95"], burgeeStyle: "swoosh" });
const harborLook = templateFor("ensign")!.build({ burgee: ["#FFD100", "#0057B8", "#E4002B"] });

const at = (days: number, hour: number, minute = 0) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  d.setUTCHours(hour + 5, minute, 0, 0); // demo clubs are on US Eastern time
  return d;
};
const ago = (days: number) => new Date(Date.now() - days * 86400000);

type P = { first: string; last: string; email?: string; role?: "officer"; title?: string; boat?: string; type?: "power" | "sail";
  exp?: "new" | "some" | "seasoned"; channel?: "email" | "text" | "push" | "none"; phone?: string; household?: string };

async function club(c: typeof s.clubs.$inferInsert, people: P[], build: (ctx: { clubId: string; m: Record<string, string>; g: Record<string, string> }) => Promise<void>) {
  const [row] = await db.insert(s.clubs).values(c).returning();
  const clubId = row.id;
  const households: Record<string, string> = {};
  const m: Record<string, string> = {};
  for (const p of people) {
    if (p.household && !households[p.household])
      households[p.household] = (await db.insert(s.households).values({ clubId, name: p.household }).returning())[0].id;
    const [mem] = await db.insert(s.members).values({
      clubId, firstName: p.first, lastName: p.last,
      email: p.email ?? `${p.first}.${p.last}@example.com`.toLowerCase(),
      role: p.role ?? "member", title: p.title, boatName: p.boat, boatType: p.type, experience: p.exp ?? "some",
      channel: p.channel ?? "email", phone: p.phone, textConsentAt: p.channel === "text" ? ago(30) : null,
      householdId: p.household ? households[p.household] : null,
      linkToken: `demo-${c.slug}-${p.first}`.toLowerCase(), feedToken: `demo-feed-${c.slug}-${p.first}`.toLowerCase(),
    }).returning();
    m[p.first] = mem.id;
  }
  const g: Record<string, string> = {};
  for (const name of ["Board", "Dock committee", "New members"]) g[name] = (await db.insert(s.groups).values({ clubId, name }).returning())[0].id;
  await build({ clubId, m, g });
}

async function main() {
  await db.execute(sql`truncate table clubs, "user", "session", "account", "verification" cascade`);

  await club(
    {
      slug: "mrbyc", name: "Mianus River Boat & Yacht Club", shortName: "MRBYC",
      tagline: "A working boat club on the Mianus River in Cos Cob.",
      about: "Members run this club themselves. They keep the docks, haul the boats and cook the chili. This page is a demonstration with made-up people and events.",
      theme: mrbycLook, settings: {
        founded: 1913,
        fees: { initiation: 300, dues: 165, payTo: "MRBYC", mailTo: "MRBYC, Attn: Membership, 98 Strickland Road, Cos Cob, CT 06807", treasurer: "the Treasurer" },
        duesRule: { dueMonthDay: "03-01", lateFeePct: 20, lapseMonthDay: "04-01" },
        committees: ["House Committee", "Membership", "Ways & Means", "Pump Out & Marine Facilities", "Social & Entertainment", "Children's Events", "Annual Bluefish Tournament", "Tidewatcher e-newsletter"],
        residency: "the Town of Greenwich",
        sponsorRequired: true,
        proofsRequired: 2,
        slipNote: "Dock slips have a waiting list kept by the Town, not the club. To get on it, apply in person at the Greenwich Town Hall Recreation Department.",
        address: "98 Strickland Road, Cos Cob, CT 06807", place: "Cos Cob Harbor, Connecticut", noaaStation: "8469549", contactEmail: "hello@example.com", demo: true },
    },
    [
      { first: "Ada", last: "Brennan", role: "officer", title: "Fleet Captain", boat: "Petrel", type: "sail", exp: "seasoned" },
      { first: "Elena", last: "Soto", role: "officer", title: "Membership Governor", exp: "some", channel: "push" },
      { first: "Tom", last: "Okafor", boat: "Second Wind", type: "power", exp: "seasoned", channel: "text", phone: "+12035550142" },
      { first: "June", last: "Hadley", email: "hadleys@example.com", household: "Hadley", boat: "Marigold", type: "sail", exp: "seasoned" },
      { first: "Walt", last: "Hadley", email: "hadleys@example.com", household: "Hadley", exp: "some" },
      { first: "Priya", last: "Raman", exp: "new" },
      { first: "Marcus", last: "Lind", boat: "Tern", type: "sail", exp: "some", channel: "none" },
      { first: "Gwen", last: "Abara", exp: "new", channel: "text", phone: "+12035550177" },
      { first: "Leo", last: "Castellano", boat: "Bluefin", type: "power", exp: "seasoned" },
      { first: "Nora", last: "Feld", exp: "some" },
    ],
    async ({ clubId, m, g }) => {
      await db.insert(s.groupMembers).values([
        { clubId, groupId: g["Board"], memberId: m.Ada }, { clubId, groupId: g["Board"], memberId: m.Elena },
        { clubId, groupId: g["Dock committee"], memberId: m.Tom }, { clubId, groupId: g["Dock committee"], memberId: m.Leo },
        { clubId, groupId: g["New members"], memberId: m.Priya }, { clubId, groupId: g["New members"], memberId: m.Gwen },
      ]);
      const ev = await db.insert(s.events).values([
        { clubId, title: "Dock work party", description: "Pulling the east finger floats before the freeze. Gloves and coffee provided. Counts toward work hours.", location: "East dock", startsAt: at(1, 9), endsAt: at(1, 12), capacity: 16, createdBy: m.Ada },
        { clubId, title: "Chili cook-off", description: "Bring a pot or bring a spoon. Judging at 6:30.", location: "Clubhouse", startsAt: at(2, 17, 30), endsAt: at(2, 20), createdBy: m.Elena },
        { clubId, title: "Board meeting", description: "Open to all members. Agenda on the documents page.", location: "Clubhouse, upstairs", startsAt: at(4, 19), signup: false, createdBy: m.Ada },
        { clubId, title: "Winter cover workshop", description: "Leo shows how he frames and ties a cover that survives February.", location: "Yard, by the travel lift", startsAt: at(6, 10), capacity: 12, createdBy: m.Ada },
      ]).returning();
      await db.insert(s.eventSignups).values([
        { clubId, eventId: ev[0].id, memberId: m.Tom, partySize: 1, enteredBy: m.Tom },
        { clubId, eventId: ev[0].id, memberId: m.Leo, partySize: 2, enteredBy: m.Leo },
        { clubId, eventId: ev[1].id, memberId: m.June, partySize: 2, note: "Bringing the white bean one", enteredBy: m.June },
        { clubId, eventId: ev[1].id, memberId: m.Priya, partySize: 1, enteredBy: m.Priya },
        { clubId, eventId: ev[1].id, memberId: m.Nora, partySize: 3, enteredBy: m.Elena },
      ]);
      await db.insert(s.notices).values([
        { clubId, title: "East dock closed Saturday morning", body: "The east finger floats come out Saturday from 9 to noon. Use the west ramp. Boats on the east side should be moved by Friday night.", urgent: true, publishedAt: ago(0.2), createdBy: m.Ada },
        { clubId, title: "Water shuts off November 22", body: "Dock water goes off for the winter on the 22nd. Fill your tanks before then.", publishedAt: ago(2), createdBy: m.Ada },
        { clubId, title: "Cook-off needs two more judges", body: "No experience needed, only an appetite. Tell Elena.", publishedAt: ago(3), createdBy: m.Elena },
        { clubId, title: "Float storage plan for the committee", body: "Draft layout is in the documents page. Comments by Thursday.", groupId: g["Dock committee"], publishedAt: ago(1), createdBy: m.Ada },
      ]);
      const offers = await db.insert(s.rideOffers).values([
        { clubId, ownerId: m.June, kind: "crew", title: "Last sail before haul-out", departsAt: at(2, 11), seats: 2, experience: "any", notes: "Two hours out past the bridge and back. Dress warm. I'll show you the ropes." },
        { clubId, ownerId: m.Tom, kind: "ride", title: "Run to Greenwich Point and back", departsAt: at(3, 13), seats: 3, experience: "any", notes: "Easy afternoon ride. Kids welcome with a life jacket." },
        { clubId, ownerId: m.Marcus, kind: "crew", title: "Delivery to the winter yard", departsAt: at(8, 8), seats: 1, experience: "some", notes: "Need one steady hand for lines at the dock." },
      ]).returning();
      await db.insert(s.rideRequests).values([
        { clubId, offerId: offers[0].id, memberId: m.Priya, note: "Never sailed. Would love to learn.", status: "pending" },
        { clubId, offerId: offers[1].id, memberId: m.Nora, note: "Two of us if there's room.", status: "accepted", decidedAt: ago(1) },
      ]);
      await db.insert(s.documents).values([
        await sampleDoc(clubId, "mrbyc", { title: "Bylaws", category: "Rules" }),
        await sampleDoc(clubId, "mrbyc", { title: "Yard and dock rules", category: "Rules" }),
        await sampleDoc(clubId, "mrbyc", { title: "November Board agenda", category: "Board" }),
        await sampleDoc(clubId, "mrbyc", { title: "Winter float storage plan (draft)", category: "Dock committee" }),
      ]);
      // The club's own sunset photo of the dock, from its current site.
      const photo = readFileSync(new URL("../../db/demo/mrbyc-dock.jpg", import.meta.url));
      const [f] = await db.insert(s.files).values({ clubId, name: "mrbyc-dock.jpg", type: "image/jpeg", size: photo.length, data: photo, membersOnly: false }).returning({ id: s.files.id });
      await addMrbycYear(clubId);
      await db.insert(s.clubPages).values({ clubId, key: "home", title: "Mianus River Boat & Yacht Club", body: "", photoId: f.id });
    },
  );

  await club(
    {
      slug: "harbor-point", name: "Harbor Point Sailing Club", shortName: "HPSC",
      tagline: "Small boats, short races, long lunches.",
      about: "Harbor Point is a made-up club. It exists to show a second look on the same core.",
      theme: harborLook, settings: { place: "Harbor Point, Long Island Sound", founded: 1952, noaaStation: "8516945", contactEmail: "hello@example.com", demo: true },
    },
    [
      { first: "Rhea", last: "Lindqvist", role: "officer", title: "Commodore", boat: "Kestrel", type: "sail", exp: "seasoned" },
      { first: "Dev", last: "Arora", boat: "Sprite", type: "sail", exp: "seasoned" },
      { first: "Maya", last: "Okonjo", exp: "new" },
      { first: "Finn", last: "Rasmussen", exp: "some", channel: "push" },
      { first: "Cora", last: "Vance", boat: "Otter", type: "sail", exp: "some" },
      { first: "Abel", last: "Moreau", exp: "new", channel: "text", phone: "+15165550119" },
    ],
    async ({ clubId, m }) => {
      const ev = await db.insert(s.events).values([
        { clubId, title: "Frostbite series, race 3", description: "First gun at 11. Dry suits required.", location: "Committee boat", startsAt: at(1, 11), capacity: 24, createdBy: m.Rhea },
        { clubId, title: "Knots and chowder", description: "Six knots worth knowing, then lunch.", location: "Sail loft", startsAt: at(3, 12), createdBy: m.Rhea },
        { clubId, title: "Rules night", description: "Mark-room arguments settled with model boats.", location: "Sail loft", startsAt: at(5, 19), createdBy: m.Rhea },
      ]).returning();
      await db.insert(s.eventSignups).values([
        { clubId, eventId: ev[0].id, memberId: m.Dev, partySize: 1, enteredBy: m.Dev },
        { clubId, eventId: ev[0].id, memberId: m.Cora, partySize: 1, enteredBy: m.Cora },
      ]);
      await db.insert(s.notices).values([
        { clubId, title: "Launch ramp iced over, use the hoist", body: "The ramp is closed until it thaws. The hoist is open from 9.", urgent: true, publishedAt: ago(0.1), createdBy: m.Rhea },
        { clubId, title: "Spring racing calendar is posted", body: "Twelve Saturdays, starting April 17.", publishedAt: ago(4), createdBy: m.Rhea },
      ]);
      const offers = await db.insert(s.rideOffers).values([
        { clubId, ownerId: m.Dev, kind: "crew", title: "Crew wanted for race 3", departsAt: at(1, 10), seats: 1, experience: "some", notes: "Jib trim. I'll talk you through the starts." },
        { clubId, ownerId: m.Cora, kind: "crew", title: "Practice sail, first-timers welcome", departsAt: at(4, 13), seats: 2, experience: "any", notes: "Light air forecast." },
      ]).returning();
      await db.insert(s.rideRequests).values([{ clubId, offerId: offers[1].id, memberId: m.Maya, note: "First time on a dinghy.", status: "pending" }]);
      await db.insert(s.documents).values([
        await sampleDoc(clubId, "harbor-point", { title: "Join the club", category: "Join", membersOnly: false }),
        await sampleDoc(clubId, "harbor-point", { title: "Sailing instructions", category: "Racing" }),
      ]);
      await addHarborPointPhoto(clubId, "Harbor Point Sailing Club");
    },
  );
  console.log("seeded demo clubs: mrbyc, harbor-point");
}

main().catch((e) => { console.error(e); process.exitCode = 1; }).finally(() => pool.end());
