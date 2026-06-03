'use client';

import { useCountUp } from '@/hooks/use-count-up';
import { useIntersection } from '@/hooks/use-intersection';
import { motion } from 'framer-motion';
import { scaleIn } from '@/lib/animation';

interface CountUpProps {
  end: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

export function CountUp({ end, duration = 1.5, prefix = '', suffix = '', className }: CountUpProps) {
  const { ref, isInView } = useIntersection({ triggerOnce: true });
  const count = useCountUp({ end, duration, enabled: isInView });

  return (
    <motion.span
      ref={ref}
      variants={scaleIn}
      initial="initial"
      animate={isInView ? 'animate' : 'initial'}
      className={className}
    >
      {prefix}{count}{suffix}
    </motion.span>
  );
}
