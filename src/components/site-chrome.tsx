'use client';

import { usePathname } from 'next/navigation';
import { Navbar } from '@/components/navbar';
import EndSlider from '@/components/shared/comeagain';

/** Masque la chrome publique (navbar, marquee, footer) sur les routes /admin. */
export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');
  const isHome = pathname === '/';

  if (isAdmin) return <>{children}</>;

  return (
    <>
      <Navbar />
      {children}
      {/* L'accueil est une vue unique plein écran : pas de footer ni de marquee. */}
      {!isHome && (
        <>
          <EndSlider />
        </>
      )}
    </>
  );
}
