import type { Metadata, Viewport } from "next";
import { Geist, Noto_Serif_Devanagari } from "next/font/google";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { MobileActionBar } from "@/components/layout/MobileActionBar";
import { CallSheetProvider } from "@/components/providers/CallSheetProvider";
import { GalleryProvider } from "@/components/providers/GalleryProvider";
import { RevealObserver } from "@/components/providers/RevealObserver";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { ScrollProgress } from "@/components/ui/ScrollProgress";
import { site } from "@/content/site";
import { jsonLdScript, seo, siteUrl, venueJsonLd } from "@/lib/seo";
import "./globals.css";

// One family for everything: Geist at 400 / 500 / 600.
const geist = Geist({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-geist",
  display: "swap",
});

// Devanagari for the Nepali greeting; only the glyphs used are worth preloading, so preload is off.
const devanagari = Noto_Serif_Devanagari({
  subsets: ["devanagari"],
  weight: ["600"],
  variable: "--font-noto-deva",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: { default: seo.title, template: `%s | ${site.name}, Tulsipur` },
  description: seo.description,
  applicationName: site.name,
  keywords: [
    "Metro Hospitality",
    "Metro Banquet",
    "banquet hall Tulsipur",
    "party palace Dang",
    "wedding venue Tulsipur",
    "restaurant Tulsipur",
    "Doghare Tulsipur",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_NP",
    title: seo.title,
    description: seo.description,
    url: "/",
  },
  twitter: { card: "summary_large_image", title: seo.title, description: seo.description },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${geist.variable} ${devanagari.variable}`}>
      <body className="min-h-dvh">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(venueJsonLd()) }} />
        <CallSheetProvider>
          <GalleryProvider>
            <Header />
            <main id="main" tabIndex={-1} className="outline-none">
              {children}
            </main>
            <Footer />
            <MobileActionBar />
            <ScrollProgress />
          </GalleryProvider>
        </CallSheetProvider>
        <RevealObserver />
        <SmoothScroll />
      </body>
    </html>
  );
}
