'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUp, ChevronRight, Mic, Plus, Sparkles, Square } from 'lucide-react';

/* ------------------------------------------------------------------ */
/*  Contenu de la démo : modifie ici les textes                        */
/* ------------------------------------------------------------------ */
const USER_MESSAGE = 'https://www.sorcidigit.com/';
const STEPS = ['Lecture du site', 'Analyse de la marque', 'Relecture et ajustements'];
const ANSWER = [
  "J'ai parcouru votre site : Sorci Digit accompagne les entreprises et startups d'Afrique de l'Ouest dans leur transformation digitale, du branding au développement web et mobile.",
  'Quelle est la priorité numéro un sur laquelle vous souhaitez concentrer vos efforts dans les prochaines semaines ?',
];
const FINAL_SECONDS = 16;

type Phase = 'typing' | 'thinking' | 'answer' | 'done';

export default function ChatDemo() {
  const reduce = useReducedMotion();
  const [cycle, setCycle] = useState(0);
  const [phase, setPhase] = useState<Phase>(reduce ? 'done' : 'typing');
  const [typed, setTyped] = useState(reduce ? USER_MESSAGE : '');
  const [seconds, setSeconds] = useState(reduce ? FINAL_SECONDS : 0);
  const [words, setWords] = useState(reduce ? 999 : 0);

  const stepIndex = Math.min(STEPS.length - 1, Math.floor(seconds / 5.5));
  const busy = phase !== 'done';

  useEffect(() => {
    if (reduce) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const intervals: ReturnType<typeof setInterval>[] = [];
    const later = (fn: () => void, ms: number) => timers.push(setTimeout(fn, ms));

    // reset
    setPhase('typing');
    setTyped('');
    setSeconds(0);
    setWords(0);

    // 1. saisie du message utilisateur
    let i = 0;
    const typing = setInterval(() => {
      i += 1;
      setTyped(USER_MESSAGE.slice(0, i));
      if (i >= USER_MESSAGE.length) clearInterval(typing);
    }, 45);
    intervals.push(typing);
    const typingEnd = USER_MESSAGE.length * 45 + 500;

    // 2. réflexion : compteur de secondes accéléré
    later(() => {
      setPhase('thinking');
      let s = 0;
      const tick = setInterval(() => {
        s += 1;
        setSeconds(s);
        if (s >= FINAL_SECONDS) clearInterval(tick);
      }, 380);
      intervals.push(tick);
    }, typingEnd);
    const thinkingEnd = typingEnd + FINAL_SECONDS * 380 + 400;

    // 3. réponse mot à mot
    const total = ANSWER.join(' ').split(' ').length;
    later(() => {
      setPhase('answer');
      let w = 0;
      const stream = setInterval(() => {
        w += 1;
        setWords(w);
        if (w >= total) clearInterval(stream);
      }, 45);
      intervals.push(stream);
    }, thinkingEnd);
    const answerEnd = thinkingEnd + total * 45 + 300;

    // 4. pause puis on recommence
    later(() => setPhase('done'), answerEnd);
    later(() => setCycle((c) => c + 1), answerEnd + 5000);

    return () => {
      timers.forEach(clearTimeout);
      intervals.forEach(clearInterval);
    };
  }, [cycle, reduce]);

  // découpe la réponse en mots pour l'animation, en gardant les paragraphes
  let counter = 0;
  const paragraphs = ANSWER.map((p) =>
    p.split(' ').map((w) => ({ w, n: ++counter })),
  );

  return (
    <section
      aria-label="Démonstration de conversation"
      className="mx-auto flex h-[520px] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white px-4 pb-4 pt-8 text-[15px] leading-7 text-neutral-900 sm:px-8"
    >
      {/* Zone de conversation */}
      <div className="flex flex-1 flex-col gap-10 overflow-hidden">
        {/* Message utilisateur */}
        <div className="flex min-h-[48px] justify-end">
          <AnimatePresence>
            {typed && (
              <motion.div
                key={cycle}
                initial={{ opacity: 0, y: 8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.25 }}
                className="rounded-2xl bg-neutral-100 px-3.5 py-2.5"
              >
                {typed}
                {phase === 'typing' && (
                  <span className="ml-0.5 inline-block h-4 w-px translate-y-0.5 animate-pulse bg-neutral-900" />
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Réponse de l'assistant */}
        {phase !== 'typing' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex gap-4"
          >
            <div
              aria-hidden
              className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-xs font-bold text-white"
            >
              S
            </div>

            <div className="min-w-0 flex-1">
              {/* Ligne d'état */}
              <div className="flex items-center gap-2 text-sm text-neutral-400">
                <span className="tabular-nums">{seconds}s</span>
                <span>·</span>
                <motion.span
                  animate={phase === 'thinking' ? { rotate: [0, 90, 180, 270, 360] } : { rotate: 0 }}
                  transition={{ duration: 2.4, repeat: phase === 'thinking' ? Infinity : 0, ease: 'linear' }}
                  className="inline-flex"
                >
                  <Sparkles className="h-4 w-4 text-neutral-700" />
                </motion.span>

                <div className="relative h-6 overflow-hidden">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={phase === 'thinking' ? stepIndex : 'final'}
                      initial={{ y: 14, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -14, opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className={`block ${phase === 'thinking' ? 'shimmer' : ''}`}
                    >
                      {phase === 'thinking' ? STEPS[stepIndex] : STEPS[STEPS.length - 1]}
                    </motion.span>
                  </AnimatePresence>
                </div>
                <ChevronRight className="h-4 w-4" />
              </div>

              {/* Texte en streaming */}
              <div className="mt-3 space-y-4">
                {paragraphs.map((para, pi) => (
                  <p key={pi}>
                    {para.map(({ w, n }) =>
                      n <= words ? (
                        <motion.span
                          key={n}
                          initial={{ opacity: 0, filter: 'blur(6px)' }}
                          animate={{ opacity: 1, filter: 'blur(0px)' }}
                          transition={{ duration: 0.3 }}
                          className="inline-block whitespace-pre"
                        >
                          {w + ' '}
                        </motion.span>
                      ) : null,
                    )}
                  </p>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Barre de saisie */}
      <div className="mt-4">
        <div className="flex items-center gap-3 rounded-full bg-white px-3 py-2.5 shadow-[0_2px_20px_rgba(0,0,0,0.08)] ring-1 ring-black/5">
          <Plus className="h-5 w-5 shrink-0 text-neutral-400" />
          <span className="flex-1 truncate text-neutral-400">Dis-moi ce que tu as en tête...</span>
          <Mic className="h-4 w-4 shrink-0 text-neutral-300" />
          <motion.div
            animate={busy ? { scale: [1, 1.06, 1] } : { scale: 1 }}
            transition={{ duration: 1.4, repeat: busy ? Infinity : 0 }}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-neutral-950 text-white"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={busy ? 'stop' : 'send'}
                initial={{ opacity: 0, rotate: -45, scale: 0.6 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 45, scale: 0.6 }}
                transition={{ duration: 0.18 }}
                className="flex"
              >
                {busy ? <Square className="h-4 w-4 fill-white" /> : <ArrowUp className="h-5 w-5" />}
              </motion.span>
            </AnimatePresence>
          </motion.div>
        </div>
        <p className="mt-3 text-center text-xs text-neutral-500">
          Sorci est une IA et peut se tromper. Vérifiez les informations importantes.
        </p>
      </div>

      {/* Effet shimmer sur le texte pendant la réflexion */}
      <style jsx global>{`
        .shimmer {
          background: linear-gradient(90deg, #a3a3a3 0%, #171717 50%, #a3a3a3 100%);
          background-size: 200% 100%;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          animation: shimmer 1.6s linear infinite;
        }
        @keyframes shimmer {
          from { background-position: 200% 0; }
          to { background-position: -200% 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          .shimmer { animation: none; color: #525252; background: none; }
        }
      `}</style>
    </section>
  );
}