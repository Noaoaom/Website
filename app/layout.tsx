import type { Metadata, Viewport } from "next";
import { astonScriptFont, drownerFont, siteFont } from "./fonts";
import { site } from "@/lib/site";
import Providers from "@/components/Providers";
import "./globals.css";

const description = `${site.name} — films for music, fashion and culture. Music videos, aftermovies, events and film scenes, directed, shot and cut in Berlin.`;

export const metadata: Metadata = {
  metadataBase: new URL("https://dickhausen.de"),
  title: `${site.name} - ${site.tagline}`,
  description,
  openGraph: {
    title: site.name,
    description,
    url: "/",
    siteName: site.name,
    images: [{ url: "/posters/hero.jpg", width: 1280, height: 720 }],
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#000000",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${siteFont.variable} ${astonScriptFont.variable} ${drownerFont.variable} lenis`}>
      <body className={`${siteFont.className} relative bg-black font-sans text-brand-red antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
