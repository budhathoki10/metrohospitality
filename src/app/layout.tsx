import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { MobileActionBar } from "@/components/layout/MobileActionBar";
import { CallSheetProvider } from "@/components/providers/CallSheetProvider";
import { GalleryProvider } from "@/components/providers/GalleryProvider";
import { RevealObserver } from "@/components/providers/RevealObserver";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { site } from "@/content/site";
import { jsonLdScript, seo, siteUrl, venueJsonLd } from "@/lib/seo";
import "./globals.css";

// Display: Cormorant Garamond, a high-contrast Garamond with the ceremony of
// engraved invitation cards. Reading: Manrope, a calm, open sans for body copy,
// labels and buttons.
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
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
  themeColor: "#171f1c",
  colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${cormorant.variable} ${manrope.variable}`}>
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
          </GalleryProvider>
        </CallSheetProvider>
        <RevealObserver />
        <SmoothScroll />
      </body>
    </html>
  );
}
