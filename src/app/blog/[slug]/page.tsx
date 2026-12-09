import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { getPublicBlogPost, getPublicBlogPosts } from "@/lib/cms-server";
import {
  BackLink,
  FadeIn,
  Kicker,
  PageShell,
  PillLink,
  Section,
} from "@/components/shared/minimal";

export const revalidate = 300;
export const dynamicParams = true;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const posts = await getPublicBlogPosts();
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublicBlogPost(slug);
  if (!post) return {};

  return {
    title: `${post.title} | Sorci Digit`,
    description: post.description,
    keywords: post.keywords.join(", "),
    authors: [{ name: post.author }],
    openGraph: {
      title: post.title,
      description: post.description,
      type: "article",
      url: `https://www.sorcidigit.com/blog/${post.slug}`,
      publishedTime: post.date,
      modifiedTime: post.updatedDate || post.date,
      authors: [post.author],
      tags: post.tags,
      images: [
        {
          url: post.coverImage,
          width: 1200,
          height: 630,
          alt: post.coverAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: [post.coverImage],
    },
    alternates: {
      canonical: `https://www.sorcidigit.com/blog/${post.slug}`,
    },
  };
}

const markdownComponents = {
  h2: ({ node, ...props }: any) => (
    <h2
      {...props}
      className="mt-11 mb-3 text-[19px] font-normal tracking-[-0.025em] text-[color:var(--sd-fg)]"
    />
  ),
  h3: ({ node, ...props }: any) => (
    <h3
      {...props}
      className="mt-9 mb-2.5 text-[15.5px] font-normal tracking-[-0.02em] text-[color:var(--sd-fg)]"
    />
  ),
  p: ({ node, ...props }: any) => (
    <p
      {...props}
      className="mb-5 text-[13.5px] leading-[1.78] text-[color:var(--sd-muted)]"
    />
  ),
  strong: ({ node, ...props }: any) => (
    <strong {...props} className="font-medium text-[color:var(--sd-fg)]" />
  ),
  ul: ({ node, ...props }: any) => (
    <ul
      {...props}
      className="mb-5 list-disc space-y-1.5 pl-5 text-[13.5px] leading-[1.75] text-[color:var(--sd-muted)]"
    />
  ),
  ol: ({ node, ...props }: any) => (
    <ol
      {...props}
      className="mb-5 list-decimal space-y-1.5 pl-5 text-[13.5px] leading-[1.75] text-[color:var(--sd-muted)]"
    />
  ),
  li: ({ node, ...props }: any) => <li {...props} className="pl-0.5" />,
  blockquote: ({ node, ...props }: any) => (
    <blockquote
      {...props}
      className="mb-5 border-l border-[color:var(--sd-line)] pl-5 text-[13.5px] italic leading-[1.75] text-[color:var(--sd-fg)]"
    />
  ),
  a: ({ node, ...props }: any) => (
    <a
      {...props}
      target="_blank"
      rel="noopener noreferrer"
      className="text-[color:var(--sd-fg)] underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-black/60"
    />
  ),
  code: ({ node, ...props }: any) => (
    <code
      {...props}
      className="rounded bg-[color:var(--sd-surface)] px-1.5 py-0.5 font-mono text-[0.9em] text-[color:var(--sd-fg)]"
    />
  ),
  hr: ({ node, ...props }: any) => (
    <hr
      {...props}
      className="my-10 border-0 border-t border-[color:var(--sd-line)]"
    />
  ),
};

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("fr-FR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getPublicBlogPost(slug);
  if (!post) notFound();

  const allPosts = await getPublicBlogPosts();
  const otherPosts = allPosts.filter((p) => p.slug !== slug).slice(0, 3);

  const siteUrl = "https://www.sorcidigit.com";
  const articleUrl = `${siteUrl}/blog/${post.slug}`;
  const coverUrl = new URL(post.coverImage || "/1.png", siteUrl).toString();

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    image: [coverUrl],
    datePublished: post.date,
    dateModified: post.updatedDate || post.date,
    inLanguage: "fr",
    author: {
      "@type": "Person",
      name: post.author,
    },
    publisher: {
      "@type": "Organization",
      "@id": `${siteUrl}#organization`,
      name: "Sorci Digit",
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/1.png`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": articleUrl,
    },
    url: articleUrl,
    keywords: post.keywords.join(", "),
  };

  return (
    <PageShell width="720px">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      <FadeIn>
        <BackLink href="/blog">le journal</BackLink>
      </FadeIn>

      <header className="mb-12 mt-6">
        <FadeIn delay={0.05}>
          <div className="flex flex-wrap items-center gap-3">
            <Kicker>{post.category}</Kicker>
            <span className="text-[10px] tracking-tight text-[color:var(--sd-faint)]">
              {post.readTime}
            </span>
          </div>
        </FadeIn>

        <FadeIn delay={0.1}>
          <h1 className="mt-4 text-[28px] font-normal leading-[1.18] tracking-[-0.035em] text-[color:var(--sd-fg)] sm:text-[36px]">
            {post.title}
          </h1>
        </FadeIn>

        <FadeIn delay={0.16}>
          <div className="mt-6 flex flex-wrap items-center gap-3 border-b border-[color:var(--sd-line)] pb-6">
            <span className="flex size-8 items-center justify-center rounded-full border border-[color:var(--sd-line)] bg-[color:var(--sd-surface)] text-[11px] tracking-tight text-[color:var(--sd-fg)]">
              {post.author.charAt(0)}
            </span>
            <span className="text-[11.5px] tracking-tight text-[color:var(--sd-muted)]">
              {post.author}
              <span className="text-[color:var(--sd-faint)]">
                {" "}
                · {post.authorRole}
              </span>
            </span>
            <span className="ml-auto text-[10.5px] tracking-tight text-[color:var(--sd-faint)]">
              {formatDate(post.date)}
            </span>
          </div>
        </FadeIn>
      </header>

      <FadeIn delay={0.1}>
        <article>
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={markdownComponents}
          >
            {post.content}
          </ReactMarkdown>
        </article>
      </FadeIn>

      {post.tags.length > 0 && (
        <FadeIn>
          <div className="mt-12 flex flex-wrap gap-1.5 border-t border-[color:var(--sd-line)] pt-6">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-[color:var(--sd-line)] px-2.5 py-1 text-[10.5px] tracking-tight text-[color:var(--sd-faint)]"
              >
                {tag}
              </span>
            ))}
          </div>
        </FadeIn>
      )}

      <Section label="en parlant de projet" className="mt-16">
        <FadeIn>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="max-w-[30ch] text-[19px] leading-[1.25] tracking-[-0.03em] text-[color:var(--sd-fg)]">
              vous avez un projet digital&nbsp;?
            </h2>
            <PillLink href="/get-started" surface>
              nous contacter
            </PillLink>
          </div>
        </FadeIn>
      </Section>

      {otherPosts.length > 0 && (
        <Section label="à lire aussi" className="mt-16">
          <div>
            {otherPosts.map((other) => (
              <Link
                key={other.slug}
                href={`/blog/${other.slug}`}
                className="group flex items-start justify-between gap-6 border-b border-[color:var(--sd-line)] py-4"
              >
                <span className="min-w-0">
                  <span className="block text-[10px] uppercase tracking-[0.16em] text-[color:var(--sd-faint)]">
                    {other.category}
                  </span>
                  <span className="mt-1 block text-[13px] leading-[1.4] tracking-[-0.01em] text-[color:var(--sd-fg)] group-hover:text-black">
                    {other.title}
                  </span>
                </span>
                <ArrowUpRight
                  size={13}
                  className="mt-1 shrink-0 text-[color:var(--sd-faint)] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </Link>
            ))}
          </div>
        </Section>
      )}
    </PageShell>
  );
}
