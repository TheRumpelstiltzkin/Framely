import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Instrument_Sans, JetBrains_Mono } from "next/font/google";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
});

const body = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-isans",
  weight: ["400", "500", "600", "700"],
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jbmono",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Framely — the free photo editor that fits every platform",
    template: "%s · Framely",
  },
  description:
    "Framely resizes, filters, and finishes photos for Instagram, TikTok, YouTube and more — with signature blurred backdrops, on-device AI background removal, batch export, and never a watermark. Free.",
  keywords: [
    "photo resizer",
    "instagram photo editor",
    "image resizer for social media",
    "batch resize photos free",
    "background remover free",
    "instasize alternative",
  ],
  openGraph: {
    type: "website",
    siteName: "Framely",
    title: "Framely — every photo, perfect fit, free",
    description:
      "Resize, filter, and finish photos for every platform. On-device AI background removal, batch ZIP export, no watermark, no credits. Free.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Framely photo editor" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Framely — every photo, perfect fit, free",
    description: "Free photo editor: platform-perfect resize, filters, AI background removal, batch export. No watermark.",
    images: ["/og.png"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#faf5ee",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
