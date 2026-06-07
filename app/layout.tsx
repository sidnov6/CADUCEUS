import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CADUCEUS — Virtual Molecular Tumor Board",
  description:
    "A multi-agent clinical decision-support system that reconstructs a hospital molecular tumor board: 55+ specialist agents deliberate in parallel to produce a fully-cited, guideline-concordant treatment recommendation with documented dissent.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`}>
      <body className="min-h-screen font-sans antialiased">
        <div className="noise" aria-hidden />
        {children}
      </body>
    </html>
  );
}
