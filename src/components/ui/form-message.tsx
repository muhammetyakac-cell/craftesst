import { AlertCircle, CheckCircle2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'

interface FormMessageProps {
  message?: string | null
  type?: 'error' | 'success'
  className?: string
}

export function FormMessage({ message, type = 'error', className }: FormMessageProps) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ opacity: 0, y: -10, height: 0 }}
          animate={{ opacity: 1, y: 0, height: 'auto' }}
          exit={{ opacity: 0, y: -10, height: 0 }}
          transition={{ duration: 0.2 }}
          className={cn(
            "flex items-start gap-2 text-sm mt-2 overflow-hidden",
            type === 'error' ? "text-destructive" : "text-green-600 dark:text-green-500",
            className
          )}
        >
          {type === 'error' ? (
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          ) : (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 10, delay: 0.1 }}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            </motion.div>
          )}
          <span className="leading-snug">{message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
