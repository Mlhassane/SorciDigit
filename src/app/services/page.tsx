import { Metadata } from "next"
import ServicesPageClient from "./page-client"

export const metadata: Metadata = {
  title: "Nos Services | Branding, Web, Apps, Cyber & IA",
  description:
    "Branding, sites web, applications, logiciels, cybersécurité et IA. Tout ce dont votre marque a besoin, bien fait, par Sorci Digit en Afrique de l'Ouest.",
  openGraph: {
    title: "Nos Services | Sorci Digit",
    description:
      "Branding, sites web, applications, logiciels, cybersécurité et IA. Tout ce dont votre marque a besoin, bien fait.",
    type: "website",
    url: "https://www.sorcidigit.com/services",
    images: [
      {
        url: "/1.png",
        width: 1200,
        height: 630,
        alt: "Sorci Digit - Nos Services",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nos Services | Sorci Digit",
    description:
      "Branding, sites web, applications, logiciels, cybersécurité et IA. Tout ce dont votre marque a besoin, bien fait.",
    images: ["/1.png"],
  },
  alternates: {
    canonical: "https://www.sorcidigit.com/services",
  },
}

export default function ServicesPage() {
  return <ServicesPageClient />
}
