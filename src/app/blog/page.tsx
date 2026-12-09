import { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { getPublicBlogPosts } from "@/lib/cms-server";
import {
  FadeIn,
  PageHeader,
  PageShell,
  PillLink,
  Section,
} from "@/components/shared/minimal";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Blog | Stratégies Digitales pour le Niger - Sorci Digit",
  description:
    "Conseils marketing digital, SEO et développement web pour les entreprises au Niger. Guides pratiques pour votre présence en ligne en Afrique de l'Ouest.",
  openGraph: {
    title: "Blog | Sorci Digit",
    description:
      "Conseils marketing digital et SEO pour les entreprises au Niger et en Afrique de l'Ouest.",
    type: "website",
    url: "https://www.sorcidigit.com/blog",
    images: [
      {
        url: "/1.png",
        width: 1200,
        height: 630,
        alt: "Sorci Digit - Blog",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog | Sorci Digit",
    description:
      "Conseils marketing digital et SEO pour les entreprises au Niger et en Afrique de l'Ouest.",
    images: ["/1.png"],
  },
  alternates: {
    canonical: "https://www.sorcidigit.com/blog",
  },
};

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("fr-FR", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });

export default async function BlogPage() {
  const blogPosts = await getPublicBlogPosts();

  return (
    <PageShell>
      <PageHeader
        kicker="journal"
        title="le blog."
        intro="Stratégies, guides et conseils pratiques pour réussir en ligne au Niger et en Afrique de l'Ouest."
      />

      <div className="border-t border-[color:var(--sd-line)]">
        {blogPosts.map((post, index) => (
          <FadeIn key={post.slug} delay={index * 0.03}>
            <Link
              href={`/blog/${post.slug}`}
              className="group grid gap-3 border-b border-[color:var(--sd-line)] py-6 sm:grid-cols-[92px_1fr_auto] sm:items-start sm:gap-7 sm:py-7"
            >
              <div className="text-[10px] uppercase leading-[1.7] tracking-[0.16em] text-[color:var(--sd-faint)]">
                <span className="block">{post.category}</span>
                <span className="block">{formatDate(post.date)}</span>
              </div>

              <div className="min-w-0">
                <h2 className="text-[15px] leading-[1.35] tracking-[-0.02em] text-[color:var(--sd-fg)] transition-colors group-hover:text-black">
                  {post.title}
                </h2>
                <p className="mt-1.5 max-w-[62ch] text-[12.5px] leading-[1.65] text-[color:var(--sd-muted)]">
                  {post.excerpt}
                </p>
              </div>

              <span className="flex items-center gap-2 text-[10.5px] tracking-tight text-[color:var(--sd-faint)] sm:pt-1">
                {post.readTime}
                <ArrowUpRight
                  size={12}
                  className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </span>
            </Link>
          </FadeIn>
        ))}

        {blogPosts.length === 0 && (
          <p className="py-12 text-[12.5px] tracking-tight text-[color:var(--sd-muted)]">
            Les premiers articles arrivent très bientôt.
          </p>
        )}
      </div>

      <Section label="prochaine étape" className="mt-20">
        <FadeIn>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="max-w-[28ch] text-[22px] leading-[1.2] tracking-[-0.03em] text-[color:var(--sd-fg)] sm:text-[26px]">
              une idée à transformer en projet&nbsp;?
            </h2>

            <div className="flex flex-wrap gap-2">
              <PillLink href="/get-started" surface>
                parler à l&apos;équipe
              </PillLink>
              <PillLink href="/services">voir les services</PillLink>
            </div>
          </div>
        </FadeIn>
      </Section>
    </PageShell>
  );
}
