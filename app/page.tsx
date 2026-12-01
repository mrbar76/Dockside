import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { listClubs } from "@/lib/core/clubs";
import { clubPage } from "@/lib/core/data";
import { effectiveTheme } from "@/lib/core/looks";
import { withClub } from "@/lib/db";
import { Burgee } from "@/components/Burgee";
import "@fontsource-variable/bodoni-moda/wght.css";
import "@fontsource-variable/bodoni-moda/wght-italic.css";
import "@fontsource-variable/jost/wght.css";
import "./dockside.css";

export const dynamic = "force-dynamic";

const Brand = () => (
  <div className="ds-brand">
    <div className="ds-mono" aria-hidden="true">D</div>
    Dockside
  </div>
);

// Dockside's own frame: a photograph when a club has one, the mark, the page.
function Frame({ photo, children }: { photo?: string | null; children: ReactNode }) {
  return (
    <main className="ds">
      <div className={photo ? "ds-hero" : "ds-hero bare"}>
        {photo && <Image src={photo} alt="" fill sizes="(min-width: 896px) 150vw, 220vw" priority />}
        <Brand />
      </div>
      <div className="ds-side">
        <Brand />
        <div className="ds-body">{children}</div>
      </div>
    </main>
  );
}

// The product's own front page: pick your club. Each club below runs on the
// same core and brings its own look; here each shows its burgee.
export default async function Home() {
  if (!process.env.DATABASE_URL)
    return (
      <Frame>
        <h1>Dockside is deployed</h1>
        <div className="ds-orn" />
        <p className="ds-say">It has no database yet. Connect a Postgres database to this project and deploy again. The demo clubs load themselves.</p>
      </Frame>
    );
  const clubs = await listClubs();
  // The front door borrows the home photograph of the first club that has one.
  const photos = await Promise.all(clubs.map((c) => withClub(c.id, async (tx) => {
    const home = await clubPage(tx, c, "home");
    return "photoId" in home && home.photoId ? `/${c.slug}/files/${home.photoId}` : null;
  })));
  return (
    <Frame photo={photos.find(Boolean)}>
      <h1>Find your club</h1>
      <div className="ds-orn" />
      {clubs.length === 0 && <p className="ds-say">No clubs here yet.</p>}
      <ul>
        {clubs.map((c) => {
          const theme = effectiveTheme(c);
          return (
            <li key={c.id}>
              <Link className="ds-row" href={`/${c.slug}`}>
                <span className="ds-disk"><Burgee colors={theme.burgee} style={theme.burgeeStyle} label="" /></span>
                <span className="ds-row-text">
                  <span className="ds-name">{c.name}</span>
                  <span className="ds-place">{c.settings.place}</span>
                </span>
                <span className="ds-chev" aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ul>
    </Frame>
  );
}
