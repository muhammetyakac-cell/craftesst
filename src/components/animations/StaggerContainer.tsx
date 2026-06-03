'use client';

import { motion, type Variants } from 'framer-motion';
import { useIntersection } from '@/hooks/use-intersection';
import { staggerContainer } from '@/lib/animation';

interface StaggerContainerProps {
  children: React.ReactNode;
  variants?: Variants;
  className?: string;
  threshold?: number;
}

export function StaggerContainer({
  children,
  variants = staggerContainer,
  className,
  threshold = 0.1,
}: StaggerContainerProps) {
  const { ref, isInView } = useIntersection({ threshold, triggerOnce: true });

  return (
    <motion.div
      ref={ref}
      variants={variants}
      initial="initial"
      animate={isInView ? 'animate' : 'initial'}
      className={className}
    >
      {children}
    </motion.div>
  );
}
