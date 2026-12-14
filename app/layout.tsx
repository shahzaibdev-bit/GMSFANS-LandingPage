import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Inter } from "next/font/google";
import "./globals.css";
import { SmoothScroll } from "@/components/shell/SmoothScroll";
import { PageTransitionProvider } from "@/components/shell/PageTransition";
import { Cursor } from "@/components/shell/Cursor";
import { Nav } from "@/components/shell/Nav";
import { ScrollProgress } from "@/components/shell/ScrollProgress";
import { ThemeMorph } from "@/components/shell/ThemeMorph";
import { Preloader } from "@/components/shell/Preloader";
import { Footer } from "@/components/sections/Footer";

const clash = localFont({
  src: "./fonts/ClashDisplay-Variable.woff2",
  variable: "--font-clash",
  weight: "200 700",
  display: "swap",
  preload: true,
  // metric-matched fallback keeps the hero from shifting when the face swaps in
  adjustFontFallback: "Arial",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  // Body text: preloaded, so normal connections get Inter at once; a slow first visit keeps the
  // metric-matched fallback for that view instead of re-wrapping paragraphs mid-read (measured CLS).
  display: "optional",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://gmsfans.example"),
  title: {
    default: "GMS Fans: Pure copper. Pure air.",
    template: "%s · GMS Fans",
  },
  description:
    "Ceiling, pedestal, bracket, table and exhaust fans with pure copper motors, wound, built and tested in-house in Gujrat, Pakistan.",
  openGraph: {
    title: "GMS Fans: Pure copper. Pure air.",
    description: "Fans wound, built and tested in-house in Gujrat, Pakistan.",
    type: "website",
    locale: "en_PK",
  },
};

export const viewport: Viewport = {
  themeColor: "#0E1116",
  colorScheme: "dark",
};

/** Before paint: skip the preloader on repeat visits within a session. */
const preloadScript = `try{if(sessionStorage.getItem("gms-preloaded"))document.documentElement.classList.add("preloaded")}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${clash.variable} ${inter.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: preloadScript }} />
      </head>
      <body>
        <SmoothScroll>
          <PageTransitionProvider>
            <ThemeMorph />
            <Preloader />
            <ScrollProgress />
            <Nav />
            <main id="main">{children}</main>
            <Footer />
            <Cursor />
          </PageTransitionProvider>
        </SmoothScroll>
      </body>
    </html>
  );
}
