import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { VaultProvider } from "@/context/VaultContext";

export const metadata: Metadata = {
  title: "Dev Labtech Venture | Sustainable Luxury Lab-Grown Diamonds",
  description: "BSE Listed creators of engineering pure, ecologically safe lab-grown diamonds.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="antialiased bg-luxury-alabaster text-luxury-dark selection:bg-luxury-gold/20 selection:text-luxury-dark">
        <VaultProvider>
          <Navbar />
          {children}
          <Footer />
        </VaultProvider>
      </body>
    </html>
  );
}