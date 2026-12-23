import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SiteAnalytics } from "@/components/site-analytics";
import { googleAnalyticsId } from "@/lib/analytics-consent";
import { Sidebar } from "@/components/layout/sidebar";
import { PreviewNotice } from "@/components/layout/preview-notice";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const description =
  "Consensusarb compares prediction-market odds with the probabilities implied by related asset prices. Public preview with simulated data; no trading.";

export const metadata: Metadata = {
  metadataBase: new URL("https://consensusarb.com"),
  title: {
    default: "Consensusarb | Belief Arbitrage Engine",
    template: "%s | Consensusarb",
  },
  description,
  openGraph: {
    title: "Consensusarb | Belief Arbitrage Engine",
    description,
    url: "https://consensusarb.com",
    siteName: "Consensusarb",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Consensusarb | Belief Arbitrage Engine",
    description,
  },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const analyticsId = googleAnalyticsId(process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID);
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[var(--background)]`}
      >
        <Sidebar />
        <main className="md:ml-64">
          <PreviewNotice />
          {children}
          {analyticsId && <SiteAnalytics id={analyticsId} />}
        </main>
      </body>
    </html>
  );
}
