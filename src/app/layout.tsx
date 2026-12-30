import type { Metadata, Viewport } from "next";
import "./globals.css";
import { cormorant, manrope } from "@/lib/fonts";
import { site } from "@/lib/site";
import { Header } from "@/components/layout/Header";
import { Overlays } from "@/components/layout/Overlays";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "VELORIÉ | The Art of Blooming", template: "%s | VELORIÉ" },
  description: site.description,
  openGraph: { siteName: site.name, type: "website", title: "VELORIÉ | The Art of Blooming", description: site.description },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#f9eff2", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${manrope.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} /></head>
      <body>
        <a href="#main" className="fixed left-4 top-4 z-[100] -translate-y-24 bg-plum px-5 py-3 text-ivory focus:translate-y-0">Skip to content</a>
        <SmoothScroll />
        <Header />
        <main id="main" tabIndex={-1} className="outline-none">{children}</main>
        <Footer />
        <Overlays />
      </body>
    </html>
  );
}
