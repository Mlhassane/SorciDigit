import type { Metadata } from 'next';
import Hero from '@/components/home/hero';
import { getGalleryItems } from '@/lib/cms-server';

export const metadata: Metadata = {
  alternates: {
    canonical: '/',
  },
};

export const revalidate = 300;

export default async function Homepage() {
  const gallery = await getGalleryItems();

  const galleryImages = gallery
    .filter((g) => g.image_url)
    .map((g) => ({ src: g.image_url, alt: g.alt || g.title }));

  return <Hero images={galleryImages} />;
}
