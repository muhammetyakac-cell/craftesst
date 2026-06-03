'use client';

import { motion } from 'framer-motion';
import { staggerContainerSlow, fadeInUp, scaleIn } from '@/lib/animation';
import { useIntersection } from '@/hooks/use-intersection';

interface Step {
  number: string;
  title: string;
  desc: string;
}

interface AnimatedHowItWorksProps {
  steps: Step[];
}

export function AnimatedHowItWorks({ steps }: AnimatedHowItWorksProps) {
  const { ref, isInView } = useIntersection({ threshold: 0.2, triggerOnce: true });

  return (
    <motion.div
      ref={ref}
      variants={staggerContainerSlow}
      initial="initial"
      animate={isInView ? 'animate' : 'initial'}
      className="grid md:grid-cols-3 gap-8 relative"
    >
      {/* Connecting line (desktop only) */}
      <div className="hidden md:block absolute top-8 left-[16.67%] right-[16.67%] h-0.5 bg-gradient-to-r from-blue-500/10 via-blue-500/50 to-blue-500/10 border-t border-dashed border-blue-500/40 z-0" />

      {steps.map((step, i) => (
        <motion.div
          key={i}
          variants={fadeInUp}
          className="relative flex flex-row items-start text-left gap-4 md:flex-col md:items-center md:text-center md:gap-4"
        >
          {/* Mobile connecting line inside the relative item wrapper */}
          {i < steps.length - 1 && (
            <div 
              className="md:hidden block absolute left-8 top-8 -translate-x-1/2 w-0.5 border-l border-dashed border-blue-500/30 z-0" 
              style={{ height: 'calc(100% + 2rem)' }}
            />
          )}

          <motion.div
            variants={scaleIn}
            className="h-16 w-16 rounded-full bg-card shadow-md border border-border flex items-center justify-center font-bold text-lg text-primary relative z-10 shrink-0"
          >
            {step.number}
          </motion.div>

          <div className="flex-1 space-y-1 md:space-y-2">
            <h3 className="font-bold text-foreground text-lg leading-snug">{step.title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">{step.desc}</p>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}
