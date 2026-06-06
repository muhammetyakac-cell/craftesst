'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { fadeIn, slideInLeft } from '@/lib/animation'
import Link from 'next/link'
import { Wrench } from 'lucide-react'
import { useTranslation } from '@/components/providers/I18nProvider'

interface AuthSplitLayoutProps {
  children: React.ReactNode
  locale: string
  imageSrc: string
  quote?: string
  quoteAuthor?: string
  reverse?: boolean
}

export function AuthSplitLayout({ children, locale, imageSrc, quote, quoteAuthor, reverse = false }: AuthSplitLayoutProps) {
  const { t } = useTranslation()
  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-background overflow-hidden">
      {/* Content Side */}
      <motion.div 
        variants={fadeIn}
        initial="initial"
        animate="animate"
        className={`flex-1 flex flex-col px-6 py-12 md:px-16 lg:px-24 xl:px-32 relative z-10 ${reverse ? 'md:order-2' : 'md:order-1'}`}
      >
        <header className="mb-12">
          <Link href={`/${locale}`} className="inline-flex items-center gap-2 group">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg group-hover:shadow-primary/25 transition-all duration-300">
              <Wrench className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-2xl font-extrabold tracking-tight text-foreground">craftmatch<span className="text-accent">.be</span></span>
          </Link>
        </header>

        <div className="flex-1 flex flex-col justify-center w-full max-w-[440px] mx-auto">
          {children}
        </div>
        
        <footer className="mt-12 text-sm text-muted-foreground text-center md:text-left">
          &copy; {new Date().getFullYear()} craftmatch.be. {t('auth.allRightsReserved')}
        </footer>
      </motion.div>

      {/* Image Side */}
      <motion.div 
        variants={slideInLeft}
        initial="initial"
        animate="animate"
        className={`hidden md:block flex-1 relative bg-muted overflow-hidden ${reverse ? 'md:order-1' : 'md:order-2'}`}
      >
        <div 
          className="absolute inset-0 bg-cover bg-center transition-transform duration-[20s] hover:scale-110"
          style={{ backgroundImage: `url('${imageSrc}')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        
        {quote && (
          <div className="absolute bottom-0 left-0 right-0 p-12 lg:p-16 text-white">
            <blockquote className="space-y-4">
              <p className="text-2xl lg:text-3xl font-medium leading-relaxed tracking-tight">
                "{quote}"
              </p>
              {quoteAuthor && (
                <footer className="text-sm font-semibold text-white/80 uppercase tracking-wider">
                  — {quoteAuthor}
                </footer>
              )}
            </blockquote>
          </div>
        )}
      </motion.div>
    </div>
  )
}
