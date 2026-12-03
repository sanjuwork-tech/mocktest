import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, DM_Mono, Newsreader } from "next/font/google";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { siteConfig } from "@/data/catalog";
import { JsonLd } from "@/components/json-ld";
import { PageMotion } from "@/components/motion/page-motion";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  display: "swap",
});
const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  display: "swap",
});
const dmMono = DM_Mono({
  variable: "--font-dm-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: "OurMocks — Discover More After Class 12",
    template: "%s | OurMocks",
  },
  description: siteConfig.shortDescription,
  keywords: [
    "online mock tests",
    "test series 2027",
    "CUET UG 2027 mock tests",
    "IISER IAT 2027 mock tests",
    "NISER NEST 2027 test series",
    "COMEDK UGET 2027 mock tests",
    "entrance exam preparation",
  ],
  applicationName: siteConfig.name,
  robots:
    process.env.VERCEL_ENV === "preview"
      ? { index: false, follow: false }
      : { index: true, follow: true },
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GOOGLE_SITE_VERIFICATION }
    : undefined,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: siteConfig.name,
    title: "OurMocks — Discover More After Class 12",
    description: siteConfig.shortDescription,
    url: "/",
    images: [
      { url: "/brand-share.png", width: 1200, height: 630, alt: "OurMocks" },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "OurMocks",
    description: siteConfig.shortDescription,
    images: ["/brand-share.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#071A4D",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteConfig.url}/#organization`,
        name: siteConfig.name,
        url: siteConfig.url,
        logo: `${siteConfig.url}/logo-mark.png`,
        description: siteConfig.shortDescription,
      },
      {
        "@type": "WebSite",
        "@id": `${siteConfig.url}/#website`,
        name: siteConfig.name,
        url: siteConfig.url,
        inLanguage: "en-IN",
        publisher: { "@id": `${siteConfig.url}/#organization` },
      },
      {
        "@type": "SiteNavigationElement",
        "@id": `${siteConfig.url}/#navigation`,
        name: "Main navigation",
        hasPart: [
          { "@type": "WebPage", name: "Home", url: siteConfig.url },
          {
            "@type": "WebPage",
            name: "Explore exams",
            url: `${siteConfig.url}/exams`,
          },
          {
            "@type": "WebPage",
            name: "Mock test series",
            url: `${siteConfig.url}/test-series`,
          },
          {
            "@type": "WebPage",
            name: "About",
            url: `${siteConfig.url}/about`,
          },
        ],
      },
    ],
  };
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${newsreader.variable} ${dmMono.variable}`}
    >
      <body>
        <SiteHeader />
        <PageMotion />
        {children}
        <SiteFooter />
        <JsonLd data={structuredData} />
      </body>
    </html>
  );
}
