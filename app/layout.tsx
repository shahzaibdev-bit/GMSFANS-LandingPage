import "@fontsource/anton/latin-400.css";
import type { Metadata } from "next";
import "@fontsource-variable/dm-sans/wght.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "@fontsource/bodoni-moda/latin-500-italic.css";
import "lenis/dist/lenis.css";
import "./globals.css";
import "./experience.css";
import { Experience } from "@/components/shell/Experience";
import { Opening } from "@/components/shell/Opening";
import { Nav } from "@/components/shell/Nav";
import { Footer } from "@/components/sections/Footer";
import { SmoothScroll } from "@/components/shell/SmoothScroll";
export const metadata: Metadata = {
  title: { default: "GMS Fans & Home Appliances | Gujranwala", template: "%s · GMS Fans" },
  description:
    "GMS Industries manufactures and supplies fans and home appliances in Gujranwala, Pakistan. Browse the 2027 catalogue and request a factory quote.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SmoothScroll>
          <a className="skip" href="#main">
            Skip to content
          </a>
          <Opening>
            <Experience>
              <Nav />
              <main id="main">{children}</main>
              <Footer />
            </Experience>
          </Opening>
        </SmoothScroll>
      </body>
    </html>
  );
}
