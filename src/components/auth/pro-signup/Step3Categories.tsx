'use client'

import { motion } from 'framer-motion'
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { slideVariants, CATEGORIES, LANGUAGES } from './shared'

import { FormMessage } from '@/components/ui/form-message'

interface Step3Props {
  direction: number;
  t: (key: string) => string;
  shake?: boolean;
  selectedCategories: string[];
  toggleCategory: (slug: string) => void;
  selectedLanguages: string[];
  toggleLanguage: (code: string) => void;
  fieldErrors?: Record<string, string>;
  onNext: () => void;
  onPrev: () => void;
}

export function Step3Categories({
  direction, t, shake,
  selectedCategories, toggleCategory,
  selectedLanguages, toggleLanguage,
  fieldErrors = {}, onNext, onPrev
}: Step3Props) {
  return (
    <motion.div
      key="step3"
      custom={direction}
      variants={slideVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="w-full absolute inset-x-0"
    >
      <div className="space-y-2 mb-6">
        <h2 className="text-2xl font-bold tracking-tight">{t('auth.proOnboardTitleStep3')}</h2>
        <p className="text-muted-foreground">{t('auth.proOnboardDescStep3')}</p>
      </div>
      <div className={`space-y-6 ${shake ? 'animate-shake' : ''}`}>
        <div className="space-y-3">
          <Label className="text-base font-semibold">{t('auth.proCategoriesLabel')}</Label>
          <div className="grid grid-cols-2 gap-2">
            {CATEGORIES.map(cat => {
              const selected = selectedCategories.includes(cat.slug)
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => toggleCategory(cat.slug)}
                  className={`flex items-center gap-2.5 p-3 rounded-xl border-2 transition-all text-left text-sm font-medium ${
                    selected
                      ? 'border-primary bg-primary/5 text-primary shadow-sm'
                      : fieldErrors?.categories 
                        ? 'border-destructive/50 bg-destructive/5 text-destructive hover:border-destructive' 
                        : 'border-border/50 bg-muted/30 hover:border-border text-foreground'
                  }`}
                >
                  <cat.icon className="h-4 w-4 shrink-0" />
                  {t('cat' + cat.slug.charAt(0).toUpperCase() + cat.slug.slice(1))}
                </button>
              )
            })}
          </div>
          <FormMessage message={fieldErrors?.categories} type="error" />
        </div>

        <div className="space-y-3">
          <Label className="text-base font-semibold">{t('auth.proLanguagesLabel')}</Label>
          <div className="flex flex-wrap gap-2">
            {LANGUAGES.map(lang => {
              const selected = selectedLanguages.includes(lang.code)
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => toggleLanguage(lang.code)}
                  className={`px-3.5 py-1.5 rounded-full text-sm font-medium border-2 transition-all ${
                    selected
                      ? 'border-primary bg-primary/5 text-primary'
                      : 'border-border/50 bg-muted/30 hover:border-border text-foreground'
                  }`}
                >
                  {lang.label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <Button variant="outline" className="flex-1 h-11 rounded-xl font-bold" onClick={onPrev}>
            <ArrowLeft className="mr-2 h-4 w-4" /> {t('auth.backBtn')}
          </Button>
          <Button
            className="flex-1 h-11 rounded-xl font-bold shadow-lg shadow-primary/25"
            onClick={onNext}
          >
            {t('auth.continueBtn')} <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>
    </motion.div>
  )
}
