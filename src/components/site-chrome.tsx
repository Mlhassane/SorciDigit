'use client';

import { usePathname } from 'next/navigation';
import { Navbar } from '@/components/navbar';
import EndSlider from '@/components/shared/comeagain';
import Footer from '@/components/shared/footer';

/** Masque la chrome publique (navbar, marquee, footer) sur les routes /admin. */
export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');

  if (isAdmin) return <>{children}</>;

  return (
    <>
      <Navbar />
      {children}
      <EndSlider />
      <Footer />
    </>
  );
}
