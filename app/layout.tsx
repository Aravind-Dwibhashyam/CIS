import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Compensation Intelligence System | CIS",
  description:
    "Level-first compensation intelligence platform. Compare structured, normalized salary data across companies and tiers.",
  keywords: ["compensation", "salary", "levels", "tech compensation", "CIS"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`}>
      <body className="bg-surface text-text-primary font-sans antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
