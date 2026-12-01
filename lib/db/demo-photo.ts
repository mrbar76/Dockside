// The made-up Harbor Point demo's home photograph: an autumn beach with
// dinghies on dollies and a pier. Generated, not a real club's photo (Avi,
// Dec 1: real clubs use their own photos; the demo gets generated ones).
import { readFileSync } from "node:fs";
import { and, eq } from "drizzle-orm";
import { db } from "./index";
import * as s from "./schema";

export async function hasHomePhoto(clubId: string) {
  const [p] = await db.select({ photoId: s.clubPages.photoId }).from(s.clubPages).where(and(eq(s.clubPages.clubId, clubId), eq(s.clubPages.key, "home")));
  return !!p?.photoId;
}

export async function addHarborPointPhoto(clubId: string, title: string) {
  const photo = readFileSync(new URL("../../db/demo/harbor-point-beach.jpg", import.meta.url));
  const [f] = await db.insert(s.files).values({ clubId, name: "harbor-point-beach.jpg", type: "image/jpeg", size: photo.length, data: photo, membersOnly: false }).returning({ id: s.files.id });
  const [page] = await db.select({ id: s.clubPages.id }).from(s.clubPages).where(and(eq(s.clubPages.clubId, clubId), eq(s.clubPages.key, "home")));
  if (page) await db.update(s.clubPages).set({ photoId: f.id }).where(eq(s.clubPages.id, page.id));
  else await db.insert(s.clubPages).values({ clubId, key: "home", title, body: "", photoId: f.id });
}
