import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { motion } from 'framer-motion';

interface MascotCompanionProps {
  mood?: 'idle' | 'celebrate' | 'encourage' | 'speak';
  message?: string;
}

export function MascotCompanion({
  mood = 'idle',
  message = 'Ready to earn XP today?',
}: MascotCompanionProps) {
  const owlRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = owlRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      if (mood === 'celebrate') {
        gsap.fromTo(
          el,
          { y: 0, scale: 0.95, rotate: -4 },
          { y: -8, scale: 1.06, rotate: 4, duration: 0.4, yoyo: true, repeat: 3, ease: 'power2.out' }
        );
      } else {
        gsap.to(el, {
          y: -5,
          duration: 1.8,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }
    }, owlRef);

    return () => ctx.revert();
  }, [mood]);

  const badgeGradient =
    mood === 'celebrate'
      ? 'from-emerald-500 to-sky-500'
      : mood === 'speak'
      ? 'from-violet-600 to-fuchsia-500'
      : 'from-indigo-600 to-violet-600';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-3.5 glass-card rounded-2xl px-4 py-3"
    >
      <div
        ref={owlRef}
        className={`w-12 h-12 shrink-0 rounded-2xl bg-gradient-to-br ${badgeGradient} flex items-center justify-center text-2xl shadow-md select-none`}
        aria-hidden="true"
      >
        🦉
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          Lexi Owl Guide
        </p>
        <p className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">
          {message}
        </p>
      </div>
    </motion.div>
  );
}
