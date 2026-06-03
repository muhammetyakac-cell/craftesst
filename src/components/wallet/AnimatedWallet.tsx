'use client';

import { motion } from 'framer-motion';
import { scaleIn, staggerContainer, fadeIn, hoverLift } from '@/lib/animation';
import { useIntersection } from '@/hooks/use-intersection';
import { useCountUp } from '@/hooks/use-count-up';
import { Coins } from 'lucide-react';

interface AnimatedBalanceCardProps {
  balance: number;
  displayName: string;
  isActive: boolean;
}

export function AnimatedBalanceCard({ balance, displayName, isActive }: AnimatedBalanceCardProps) {
  const { ref, isInView } = useIntersection({ threshold: 0.3, triggerOnce: true });
  const animatedBalance = useCountUp({ end: balance, duration: 1.5, enabled: isInView });

  return (
    <motion.div
      ref={ref}
      variants={scaleIn}
      initial="initial"
      animate={isInView ? 'animate' : 'initial'}
    >
      <div className="bg-gradient-to-br from-blue-600 to-cyan-500 text-white border-0 shadow-xl mb-8 rounded-2xl">
        <div className="py-8 px-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium mb-1">Token Bakiyeniz</p>
              <div className="flex items-baseline gap-2">
                <motion.span
                  className="text-5xl font-extrabold"
                  key={animatedBalance}
                >
                  {animatedBalance}
                </motion.span>
                <span className="text-blue-200 text-lg">token</span>
              </div>
              <p className="text-blue-200 text-sm mt-2">
                {displayName}
                {!isActive && ' · ⏳ Onay bekleniyor'}
              </p>
            </div>
            <motion.div
              className="h-20 w-20 rounded-2xl bg-white/10 flex items-center justify-center"
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut', repeatDelay: 3 }}
            >
              <Coins className="h-10 w-10 text-white/80" />
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

interface AnimatedPackageGridProps {
  children: React.ReactNode;
}

export function AnimatedPackageGrid({ children }: AnimatedPackageGridProps) {
  const { ref, isInView } = useIntersection({ threshold: 0.1, triggerOnce: true });

  return (
    <motion.div
      ref={ref}
      variants={staggerContainer}
      initial="initial"
      animate={isInView ? 'animate' : 'initial'}
      className="grid md:grid-cols-3 gap-4 mb-10"
    >
      {children}
    </motion.div>
  );
}

interface AnimatedPackageCardProps {
  children: React.ReactNode;
}

export function AnimatedPackageCard({ children }: AnimatedPackageCardProps) {
  return (
    <motion.div variants={fadeIn} {...hoverLift}>
      {children}
    </motion.div>
  );
}
