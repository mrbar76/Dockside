import Link from "next/link";
import "@fontsource-variable/bodoni-moda/wght.css";
import "@fontsource-variable/bodoni-moda/wght-italic.css";
import "@fontsource-variable/jost/wght.css";
import "./dockside.css";

export default function NotFound() {
  return (
    <main className="ds">
      <div className="ds-hero bare">
        <div className="ds-brand"><div className="ds-mono" aria-hidden="true">D</div>Dockside</div>
      </div>
      <div className="ds-side">
        <div className="ds-brand"><div className="ds-mono" aria-hidden="true">D</div>Dockside</div>
        <div className="ds-body">
          <h1>That page is not here</h1>
          <div className="ds-orn" />
          <p className="ds-say">The link may be old, or a personal link may have been replaced with a new one.</p>
          <Link className="ds-link" href="/">Find your club</Link>
        </div>
      </div>
    </main>
  );
}
