"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function Tabs({ items }: { items: { href: string; label: string; wideOnly?: boolean }[] }) {
  const path = usePathname();
  // The tapped tab shows as current at once, before its page arrives. The tap
  // is forgotten as soon as the page changes.
  const [tapped, setTapped] = useState<string | null>(null);
  const [seen, setSeen] = useState(path);
  if (seen !== path) { setSeen(path); setTapped(null); }
  const going = seen === path ? tapped : null;
  return (
    <nav className="tabs" aria-label="Sections">
      {items.map((it) => (
        <Link key={it.href} href={it.href} className={it.wideOnly ? "wide-only" : undefined}
          onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) setTapped(it.href); }}
          aria-current={(going ? going === it.href : path === it.href || path.startsWith(it.href + "/")) ? "page" : undefined}>
          {it.label}
        </Link>
      ))}
    </nav>
  );
}
