import { Github, Instagram, Linkedin, Twitter, } from 'lucide-react';
import Link from 'next/link';
import { FaWhatsapp } from 'react-icons/fa';

export default function Footer() {
  return (
    <footer className="bg-muted/30 relative overflow-hidden rounded-t-3xl border-t md:rounded-t-[4rem]">
      <div className="absolute inset-0 -z-10">
        <div className="bg-primary/30 dark:bg-primary/10 absolute bottom-0 left-0 h-64 w-64 rounded-full blur-3xl"></div>
        <div className="absolute top-1/4 right-0 h-72 w-72 rounded-full bg-blue-500/30 blur-3xl dark:bg-blue-500/10"></div>
      </div>
      <div className="container mx-auto max-w-6xl px-5 pt-16 pb-8">
        <div className="mb-12 grid grid-cols-2 gap-8 md:grid-cols-6">
          <div className="col-span-2">
            <div className="mb-4 flex items-center justify-start gap-2">
              <img
                src="/1.png"
                alt="logo"
                className="h-8 w-8 rounded-full"
              />
              <span className="text-black text-2xl font-bold serif italic">
                Sorci Digit
              </span>
            </div>
            <p className="text-gray-500 mb-4 grotesk">
              Tout ce dont votre marque a besoin, bien fait.
            </p>
            <div className="flex space-x-3">
              <Link
                href="https://twitter.com/sorci_digit"
                target="_blank"
                aria-label="Sorci Digit sur Twitter"
                rel="noopener noreferrer"
                className="bg-background hover:bg-muted rounded-full p-2 transition-colors"
              >
                <Twitter className="h-5 w-5" />
              </Link>
              <Link
                href="https://instagram.com/sorci_digit"
                target="_blank"
                aria-label="Sorci Digit sur Instagram"
                rel="noopener noreferrer"
                className="bg-background hover:bg-muted rounded-full p-2 transition-colors"
              >
                <Instagram className="h-5 w-5" />
              </Link>
              <Link
                href="https://www.linkedin.com/company/sorci-digit/?lipi=urn%3Ali%3Apage%3Ad_flagship3_search_srp_all%3BDrPDXa9lQDet8fARhqsEAw%3D%3D"
                target="_blank"
                aria-label="Sorci Digit sur LinkedIn"
                rel="noopener noreferrer"
                className="bg-background hover:bg-muted rounded-full p-2 transition-colors"
              >
                <Linkedin className="h-5 w-5" />
              </Link>

              <Link
                href="https://wa.me/22777042181"
                target="_blank"
                aria-label="Discuter avec Sorci Digit sur WhatsApp"
                rel="noopener noreferrer"
                className="relative group"
              >
                <div className="p-2 rounded-full bg-green-500 hover:bg-green-600 text-white animate-pulse shadow-lg transition duration-300 ease-in-out">
                  <FaWhatsapp className="h-5 w-5" />
                </div>
                <span className="absolute -top-8 left-1/2 -translate-x-1/2 scale-0 group-hover:scale-100 transition-all text-xs text-gray-500 grotesk">
                  Discuter sur WhatsApp
                </span>
              </Link>
            </div>
          </div>
        </div>
        <div className="border-muted/50 relative border-t pt-8">
          <div className="via-primary/70 absolute top-0 left-1/2 h-px w-1/2 -translate-x-1/2 bg-gradient-to-r from-transparent to-transparent"></div>
          <div className="text-muted-foreground flex flex-col items-center justify-between text-sm md:flex-row">
            <p className="grotesk">
              ©{new Date().getFullYear()}{' '}
              <span className="text-black font-bold serif italic">Sorci Digit</span>. Tous droits réservés.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
