import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { VaultProvider } from "@/context/VaultContext"; 

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Dev Labtech Venture Ltd.",
  description: "B2B Lab-Grown Diamond Enterprise Framework",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geist.variable}`}>
      <body className="bg-luxury-white text-luxury-dark antialiased">
        <VaultProvider>
          <Navbar />
          {children}
        </VaultProvider>
      </body>
    </html>
  );
}