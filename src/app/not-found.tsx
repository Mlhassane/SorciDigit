import type { Metadata } from "next";

import {
  FadeIn,
  Kicker,
  PageShell,
  PillLink,
} from "@/components/shared/minimal";

export const metadata: Metadata = {
  title: "Page introuvable | Sorci Digit",
  description: "La page que vous cherchez n'existe pas ou a été déplacée.",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <PageShell width="560px" className="flex min-h-[60vh] flex-col justify-center">
      <FadeIn>
        <Kicker>erreur 404</Kicker>
      </FadeIn>

      <FadeIn delay={0.06}>
        <h1 className="mt-4 text-[32px] font-normal leading-[1.12] tracking-[-0.04em] text-[color:var(--sd-fg)] sm:text-[42px]">
          page introuvable.
        </h1>
      </FadeIn>

      <FadeIn delay={0.12}>
        <p className="mt-5 max-w-[42ch] text-[13.5px] leading-[1.7] text-[color:var(--sd-muted)]">
          La page que vous cherchez n&apos;existe pas, a été déplacée ou son
          adresse a changé.
        </p>
      </FadeIn>

      <FadeIn delay={0.18}>
        <div className="mt-8 flex flex-wrap gap-2">
          <PillLink href="/" surface>
            retour à l&apos;accueil
          </PillLink>
          <PillLink href="/get-started">nous contacter</PillLink>
        </div>
      </FadeIn>
    </PageShell>
  );
}
