'use client';

import { motion } from 'framer-motion';
import { staggerContainer, fadeIn, hoverLift } from '@/lib/animation';
import { useIntersection } from '@/hooks/use-intersection';

interface AnimatedFeedListProps {
  children: React.ReactNode;
}

export function AnimatedFeedList({ children }: AnimatedFeedListProps) {
  const { ref, isInView } = useIntersection({ threshold: 0.05, triggerOnce: true });

  return (
    <motion.div
      ref={ref}
      variants={staggerContainer}
      initial="initial"
      animate={isInView ? 'animate' : 'initial'}
      className="space-y-4"
    >
      {children}
    </motion.div>
  );
}

interface AnimatedFeedCardProps {
  children: React.ReactNode;
}

export function AnimatedFeedCard({ children }: AnimatedFeedCardProps) {
  return (
    <motion.div variants={fadeIn} {...hoverLift}>
      {children}
    </motion.div>
  );
}
