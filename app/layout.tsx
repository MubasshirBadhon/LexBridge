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
      <body className="min-h-screen bg-ink-950 font-sans">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        >
          <div className="animate-float-slow absolute -left-40 top-[-12rem] h-[34rem] w-[34rem] rounded-full bg-accent/10 blur-[130px]" />
          <div className="animate-float-slow absolute -right-40 bottom-[-16rem] h-[38rem] w-[38rem] rounded-full bg-accent-indigo/10 blur-[140px] [animation-delay:2s]" />
          <div className="absolute left-1/2 top-1/3 h-[26rem] w-[26rem] -translate-x-1/2 rounded-full bg-accent-cyan/[0.05] blur-[120px]" />
        </div>
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
