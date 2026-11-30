import type { Metadata, Viewport } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { themeScript } from "@/components/theme-toggle";
import { content, SITE_URL } from "@/lib/content";
import "./globals.css";

const { profile } = content;
const description = `${profile.name}, ${profile.headline} based in ${profile.location.city}, ${profile.location.country}. ${profile.summary.split(". ")[0]}.`;
const indexable = process.env.SITE_INDEXABLE !== "false";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${profile.name} · ${profile.headline}`, template: `%s · ${profile.name}` },
  description,
  authors: [{ name: profile.name }],
  alternates: { canonical: "/" },
  openGraph: { type: "profile", siteName: profile.name, title: `${profile.name} · ${profile.headline}`, description, url: "/" },
  twitter: { card: "summary_large_image", title: `${profile.name} · ${profile.headline}`, description },
  robots: indexable ? { index: true, follow: true } : { index: false, follow: false },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#fbfaf8" }, { media: "(prefers-color-scheme: dark)", color: "#0f1012" }],
  width: "device-width",
  initialScale: 1,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: profile.name,
      jobTitle: profile.headline,
      url: SITE_URL,
      address: { "@type": "PostalAddress", addressLocality: profile.location.city, addressRegion: profile.location.region, addressCountry: profile.location.countryCode },
      alumniOf: content.education.map((e) => ({ "@type": "CollegeOrUniversity", name: e.institution })),
      worksFor: content.experience.filter((e) => !e.end).map((e) => ({ "@type": "Organization", name: e.company })),
      knowsLanguage: profile.languages.map((l) => l.language),
      sameAs: profile.contacts.map((c) => c.url),
    },
    { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: SITE_URL, name: profile.name, publisher: { "@id": `${SITE_URL}/#person` } },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="no-print sr-only z-50 rounded-md bg-accent px-4 py-2 text-accent-fg focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
