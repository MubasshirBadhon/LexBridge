import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const title = "LexBridge – AI Compliance for South Asia & Europe";
const description =
  "AI-powered compliance copilot for GDPR, EU AI Act and India’s DPDP Act";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://lexbridge.imagiverseit.com",
  ),
  title,
  description,
  keywords: [
    "AI compliance",
    "GDPR",
    "EU AI Act",
    "DPDP Act",
    "India",
    "Europe",
    "contract analysis",
    "cross-border data transfers",
    "legal tech",
    "Imagiverse IT",
  ],
  applicationName: "LexBridge",
  authors: [{ name: "Imagiverse IT" }],
  creator: "Imagiverse IT",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "LexBridge",
    title,
    description,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "/",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="min-h-screen bg-ink-950 font-sans">{children}</body>
    </html>
  );
}
