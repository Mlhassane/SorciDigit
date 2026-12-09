import type { Metadata } from "next";
import "./globals.css";
import SiteChrome from "@/components/site-chrome";

const siteUrl = "https://www.sorcidigit.com";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.sorcidigit.com"),
  title: 'Sorci Digit | Agence Digitale : Branding, Web, Apps, Cyber & IA',
  description: "Branding, sites web, applications, logiciels, cybersécurité et IA : tout ce dont votre marque a besoin, bien fait, par Sorci Digit.",
  keywords: 'agence digitale afrique, branding, création site web, application mobile, logiciel sur mesure, cybersécurité, intelligence artificielle, niamey, niger, agence web',
  authors: [{ name: 'Sorci Digit' }],
  creator: "Sorci Digit",
  publisher: "Sorci Digit",
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-video-preview': -1, 'max-image-preview': 'large', 'max-snippet': -1 } },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: siteUrl,
    siteName: "Sorci Digit",
    title: "Sorci Digit | Votre Agence Digitale sur mesure",
    description: "Branding, sites web, applications, logiciels, cybersécurité et IA. Tout ce dont votre marque a besoin, bien fait.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Sorci Digit - Agence Digitale en Afrique",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sorci Digit | Votre Agence Digitale sur mesure",
    description: "Branding, sites web, applications, logiciels, cybersécurité et IA. Tout ce dont votre marque a besoin, bien fait.",
    images: ["/og-image.png"],
    creator: "@sorcidigit",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48 64x64 128x128 256x256", type: "image/x-icon" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: "/favicon.ico",
  },
  manifest: "/site.webmanifest",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <head>
        {/* Structured data: Organization + WebSite */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  "@id": `${siteUrl}#organization`,
                  name: "Sorci Digit",
                  url: siteUrl,
                  logo: {
                    "@type": "ImageObject",
                    url: `${siteUrl}/1.png`,
                    width: 736,
                    height: 736,
                  },
                  image: `${siteUrl}/1.png`,
                  description: "Branding, sites web, applications, logiciels, cybersécurité et IA : tout ce dont votre marque a besoin, bien fait.",
                  knowsAbout: [
                    "Branding",
                    "Sites web",
                    "Applications mobiles",
                    "Logiciels sur mesure",
                    "Cybersécurité",
                    "Intelligence artificielle",
                  ],
                  foundingLocation: "Maradi, Niger",
                  address: {
                    "@type": "PostalAddress",
                    addressCountry: "NE",
                    addressRegion: "Maradi",
                    addressLocality: "Maradi",
                  },
                  contactPoint: {
                    "@type": "ContactPoint",
                    telephone: "+22777042181",
                    contactType: "customer service",
                    availableLanguage: ["fr", "en"],
                  },
                  sameAs: [
                    "https://twitter.com/sorci_digit",
                    "https://instagram.com/sorci_digit",
                    "https://www.linkedin.com/company/sorci-digit/",
                    "https://www.facebook.com/sorcidigit",
                    "https://wa.me/22777042181",
                  ],
                },
                {
                  "@type": "WebSite",
                  "@id": `${siteUrl}#website`,
                  url: siteUrl,
                  name: "Sorci Digit",
                  description: "L'agence digitale de référence en Afrique de l'Ouest.",
                  inLanguage: "fr-FR",
                  publisher: { "@id": `${siteUrl}#organization` },
                  potentialAction: {
                    "@type": "SearchAction",
                    target: `${siteUrl}/search?q={search_term_string}`,
                    "query-input": "required name=search_term_string",
                  },
                },
                {
                  "@type": "ProfessionalService",
                  "@id": `${siteUrl}#localbusiness`,
                  name: "Sorci Digit",
                  image: `${siteUrl}/1.png`,
                  logo: `${siteUrl}/1.png`,
                  url: siteUrl,
                  email: "contact@sorcidigit.com",
                  telephone: "+22777042181",
                  priceRange: "€€",
                  address: {
                    "@type": "PostalAddress",
                    addressCountry: "NE",
                    addressRegion: "Maradi",
                    addressLocality: "Maradi",
                  },
                  description: "Agence digitale spécialisée dans le développement web, mobile, branding et stratégie digitale en Afrique de l'Ouest.",
                  openingHoursSpecification: [
                    {
                      "@type": "OpeningHoursSpecification",
                      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
                      opens: "09:00",
                      closes: "18:00",
                    },
                  ],
                },
              ],
            }),
          }}
        />
      </head>

      <body className="antialiased">
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
