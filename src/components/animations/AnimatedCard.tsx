'use client';

import { motion, type Variants } from 'framer-motion';
import { fadeIn, hoverLift } from '@/lib/animation';

interface AnimatedCardProps {
  children: React.ReactNode;
  variants?: Variants;
  className?: string;
  enableHover?: boolean;
}

export function AnimatedCard({
  children,
  variants = fadeIn,
  className,
  enableHover = true,
}: AnimatedCardProps) {
  return (
    <motion.div
      variants={variants}
      {...(enableHover ? hoverLift : {})}
      className={className}
    >
      {children}
    </motion.div>
  );
}
