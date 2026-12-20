import type { Metadata, Viewport } from "next";
import { SITE_URL } from "@/lib/site-url";
import { Cormorant_Garamond, Jost } from "next/font/google";
import "./globals.css";
import SiteHeader from "@/components/store/SiteHeader";
import StoreFooter from "@/components/store/StoreFooter";
import Loupe from "@/components/store/Loupe";
import StoreChrome from "@/components/store/StoreChrome";
import { BagProvider } from "@/components/store/BagContext";
import { CatalogProvider } from "@/lib/catalog-context";
import { getCatalog } from "@/lib/server/catalog";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

// fonts are downloaded at build time and served from this site (no Google request from visitors)
const display = Cormorant_Garamond({ subsets: ["latin"], weight: ["300", "400", "500"], style: ["normal", "italic"], variable: "--font-cormorant", display: "swap" });
const body = Jost({ subsets: ["latin"], weight: ["300", "400", "500"], variable: "--font-jost", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "DLV Jewellery | Lab-grown diamond jewellery in hallmarked gold", template: "%s" },
  description: "Concept storefront for lab-grown diamond jewellery: 3D ring box, live camera try-on, prices from today's gold rate, and an admin panel with Excel import.",
  applicationName: "DLV Jewellery",
  authors: [{ name: "Harshit Vanani", url: "https://github.com/HarshitVanani" }],
  openGraph: {
    type: "website",
    siteName: "DLV Jewellery",
    title: "DLV Jewellery: lab-grown diamonds, tried on live",
    description: "3D ring box, camera try-on for rings, earrings, pendants and bracelets, and prices from today's gold rate.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "DLV Jewellery storefront" }],
  },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
};

export const viewport: Viewport = { themeColor: "#2b231e" };

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const products = await getCatalog(); // live products from the database (cached)
  return (
    <html lang="en" className={`scroll-smooth ${display.variable} ${body.variable}`}>
      <body className="antialiased bg-dlv-ivory text-dlv-ink font-body selection:bg-dlv-champagne/30">
          <CatalogProvider products={products}>
          <BagProvider>
            <StoreChrome><SiteHeader /></StoreChrome>
            {children}
            <StoreChrome><StoreFooter /><Loupe /></StoreChrome>
          </BagProvider>
          </CatalogProvider>
          <Analytics />
          <SpeedInsights />
      </body>
    </html>
  );
}
