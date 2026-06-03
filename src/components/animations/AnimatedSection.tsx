'use client';

import { motion, type Variants } from 'framer-motion';
import { useIntersection } from '@/hooks/use-intersection';
import { fadeIn } from '@/lib/animation';

interface AnimatedSectionProps {
  children: React.ReactNode;
  variants?: Variants;
  className?: string;
  delay?: number;
  threshold?: number;
  as?: 'div' | 'section' | 'article' | 'aside' | 'main';
}

const motionComponents = {
  div: motion.div,
  section: motion.section,
  article: motion.article,
  aside: motion.aside,
  main: motion.main,
} as const;

export function AnimatedSection({
  children,
  variants = fadeIn,
  className,
  delay = 0,
  threshold = 0.1,
  as = 'div',
}: AnimatedSectionProps) {
  const { ref, isInView } = useIntersection({ threshold, triggerOnce: true });
  const Component = motionComponents[as];

  return (
    <Component
      ref={ref}
      variants={variants}
      initial="initial"
      animate={isInView ? 'animate' : 'initial'}
      transition={delay > 0 ? { delay } : undefined}
      className={className}
    >
      {children}
    </Component>
  );
}
