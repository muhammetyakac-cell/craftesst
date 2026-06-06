import { Wrench, Key, Paintbrush, Hammer, Thermometer, Sparkles, Home, Zap } from 'lucide-react'

import type { Variants } from 'framer-motion'

export const slideVariants: Variants = {
  initial: (direction: number) => ({
    x: direction > 0 ? 50 : -50,
    opacity: 0
  }),
  animate: {
    x: 0,
    opacity: 1,
    transition: {
      duration: 0.3,
      ease: 'easeOut'
    }
  },
  exit: (direction: number) => ({
    x: direction < 0 ? 50 : -50,
    opacity: 0,
    transition: {
      duration: 0.2
    }
  })
}

export const CATEGORIES = [
  { slug: 'electrician', icon: Zap, label: 'Elektrikçi', color: 'bg-amber-100 text-amber-900 dark:bg-amber-900/30 dark:text-amber-500 border-amber-200' },
  { slug: 'plumber', icon: Wrench, label: 'Tesisatçı', color: 'bg-blue-100 text-blue-700 border-blue-200' },
  { slug: 'painter', icon: Paintbrush, label: 'Boyacı', color: 'bg-pink-100 text-pink-700 border-pink-200' },
  { slug: 'carpenter', icon: Hammer, label: 'Doğramacı', color: 'bg-orange-100 text-orange-700 border-orange-200' },
  { slug: 'locksmith', icon: Key, label: 'Çilingir', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  { slug: 'hvac', icon: Thermometer, label: 'Klima Teknisyeni', color: 'bg-red-100 text-red-700 border-red-200' },
  { slug: 'cleaning', icon: Sparkles, label: 'Temizlikçi', color: 'bg-cyan-100 text-cyan-700 border-cyan-200' },
  { slug: 'renovation', icon: Home, label: 'Tadilat', color: 'bg-violet-100 text-violet-700 border-violet-200' },
]

export const LANGUAGES = [
  { code: 'NL', label: 'Nederlands' },
  { code: 'FR', label: 'Français' },
  { code: 'EN', label: 'English' },
  { code: 'TR', label: 'Türkçe' },
  { code: 'AR', label: 'العربية' },
  { code: 'DE', label: 'Deutsch' },
]
