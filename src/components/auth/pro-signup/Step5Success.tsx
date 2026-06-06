'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { CheckCircle2 } from 'lucide-react'
import { slideVariants } from './shared'
import confetti from 'canvas-confetti'
import { useEffect } from 'react'

interface Step5Props {
  direction: number;
  locale: string;
  t: (key: string) => string;
}

export function Step5Success({ direction, locale, t }: Step5Props) {
  useEffect(() => {
    const duration = 2.5 * 1000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#1b4a73', '#ba4b33', '#2e7d6f'] // Primary, Accent, Success
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#1b4a73', '#ba4b33', '#2e7d6f']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  }, []);
  return (
    <motion.div
      key="step5"
      custom={direction}
      variants={slideVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="w-full absolute inset-x-0"
    >
      <div className="flex flex-col items-center text-center space-y-6 mt-8">
        <div className="h-20 w-20 rounded-full bg-accent/10 flex items-center justify-center relative">
          <div className="absolute inset-0 rounded-full border-4 border-accent/20 border-t-accent animate-spin" />
          <CheckCircle2 className="h-10 w-10 text-accent relative z-10" />
        </div>
        
        <div className="space-y-2">
          <h2 className="text-2xl font-bold tracking-tight">{t('auth.proOnboardTitleStep5')}</h2>
          <p className="text-muted-foreground max-w-[320px] mx-auto">
            {t('auth.proOnboardDescStep5')}
          </p>
        </div>

        <div className="p-5 bg-muted/50 rounded-2xl text-sm text-foreground space-y-3 w-full text-left">
          <div className="flex items-center gap-3">
            <div className="h-2 w-2 rounded-full bg-accent" />
            <p>{t('auth.proOnboardInfoTime')}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-2 w-2 rounded-full bg-accent" />
            <p>{t('auth.proOnboardInfoEmail')}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-2 w-2 rounded-full bg-accent" />
            <p>{t('auth.proOnboardInfoTokens')}</p>
          </div>
        </div>

        <Link href={`/${locale}`} className="w-full">
          <Button className="w-full h-11 rounded-xl font-bold" variant="outline">
            {t('auth.backToHomeBtn')}
          </Button>
        </Link>
      </div>
    </motion.div>
  )
}
