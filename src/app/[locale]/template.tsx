'use client'

import { motion } from 'framer-motion'
import { fadeIn } from '@/lib/animation'

export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      variants={fadeIn}
      initial="initial"
      animate="animate"
      exit="exit"
      className="w-full flex-1 flex flex-col"
    >
      {children}
    </motion.div>
  )
}
