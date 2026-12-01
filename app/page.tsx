import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { listClubs } from "@/lib/core/clubs";
import { effectiveTheme } from "@/lib/core/looks";
import { Burgee } from "@/components/Burgee";
import "@fontsource/marcellus/400.css";
import "@fontsource-variable/jost/wght.css";
import "./dockside.css";
import harbor from "./dockside-harbor.jpg";

export const dynamic = "force-dynamic";

const Brand = () => (
  <div className="ds-brand">
    <div className="ds-mono" aria-hidden="true">D</div>
    Dockside
  </div>
);

// Dockside's own frame: its harbor photograph, the mark, the page. The picture
// belongs to no club (it was generated for Dockside).
function Frame({ children }: { children: ReactNode }) {
  return (
    <main className="ds">
      <div className="ds-hero">
        <Image src={harbor} alt="" fill sizes="(min-width: 896px) 90vw, 130vw" placeholder="blur" priority />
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
  return (
    <Frame>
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
