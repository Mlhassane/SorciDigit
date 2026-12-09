"use client";

import { AnimationPlaybackControls, motion, useAnimate } from "framer-motion";
import { useEffect, useRef, useState } from "react";

const STEPS = [
  { step: "01", title: "audit & stratégie" },
  { step: "02", title: "création & développement" },
  { step: "03", title: "lancement & croissance" },
];

export default function EndSlider() {
  const animation = useRef<AnimationPlaybackControls | null>(null);
  const [scope, animate] = useAnimate();
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    animation.current = animate(
      scope.current,
      { x: "-50%" },
      { duration: 34, ease: "linear", repeat: Infinity }
    );
  }, [animate, scope]);

  useEffect(() => {
    if (animation.current) {
      animation.current.speed = slow ? 0.45 : 1;
    }
  }, [slow]);

  return (
    <section className="overflow-hidden border-y border-[color:var(--sd-line)] bg-[color:var(--sd-bg)]">
      <div className="flex overflow-x-clip py-3">
        <motion.div
          ref={scope}
          onMouseEnter={() => setSlow(true)}
          onMouseLeave={() => setSlow(false)}
          className="flex flex-none items-center gap-10 pr-10 text-[10px] uppercase tracking-[0.2em] text-[color:var(--sd-faint)]"
        >
          {[...STEPS, ...STEPS].map((item, index) => (
            <div key={index} className="flex items-center gap-3 whitespace-nowrap">
              <span className="tabular-nums">{item.step}</span>
              <span>{item.title}</span>
              <span aria-hidden="true" className="text-[color:var(--sd-line)]">
                ·
              </span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
