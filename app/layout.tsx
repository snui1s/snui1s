import type { Metadata } from "next";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import "./globals.css";

const display = Bricolage_Grotesque({ variable: "--font-display", subsets: ["latin"], weight: ["400", "600", "800"] });
const sans = Inter({ variable: "--font-sans", subsets: ["latin"], weight: ["400", "500", "600"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://snui1s.github.io"),
  title: { default: "Pawee Indulakshana — AI Engineer", template: "%s — Pawee Indulakshana" },
  description: "An illustrated purple city. Walk into each building to see Pawee Indulakshana's work, experience, skills and contact details.",
  openGraph: {
    title: "Pawee Indulakshana — AI Engineer",
    description: "Walk into a purple city to see projects, experience and skills.",
    siteName: "Pawee Indulakshana",
    images: ["/art/og.png"],
    locale: "en_US",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${sans.variable}`}>
        {children}
        <div className="grain" aria-hidden />
      </body>
    </html>
  );
}
