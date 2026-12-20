import type { Metadata } from "next";
import "./globals.css";
import SiteHeader from "@/components/store/SiteHeader";
import StoreFooter from "@/components/store/StoreFooter";
import Loupe from "@/components/store/Loupe";
import StoreChrome from "@/components/store/StoreChrome";
import { BagProvider } from "@/components/store/BagContext";
import { VaultProvider } from "@/context/VaultContext";
import { CatalogProvider } from "@/lib/catalog-context";
import { getCatalog } from "@/lib/server/catalog";

export const metadata: Metadata = {
  title: "DLV Jewellery | Lab-grown diamond jewellery in hallmarked gold",
  description: "Lab-grown diamond rings, earrings, pendants and bracelets in 14KT and 18KT hallmarked gold, made in Surat by Dev Labtech Venture.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const products = await getCatalog(); // live products from the database (cached)
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Jost:wght@300;400;500&display=swap" rel="stylesheet" />
      </head>
      <body className="antialiased bg-dlv-ivory text-dlv-ink font-body selection:bg-dlv-champagne/30">
        <VaultProvider>
          <CatalogProvider products={products}>
          <BagProvider>
            <StoreChrome><SiteHeader /></StoreChrome>
            {children}
            <StoreChrome><StoreFooter /><Loupe /></StoreChrome>
          </BagProvider>
          </CatalogProvider>
        </VaultProvider>
      </body>
    </html>
  );
}
