import type { Metadata } from "next";
import "@fontsource-variable/geist/wght.css";
import "@fontsource-variable/newsreader/opsz.css";
import "@fontsource-variable/newsreader/opsz-italic.css";
import "@fontsource/marcellus/400.css";
import "@fontsource-variable/jost/wght.css";
import "./globals.css";
import "./skins.css";

export const metadata: Metadata = { title: "Dockside", description: "One shared core for member-run boat clubs." };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
