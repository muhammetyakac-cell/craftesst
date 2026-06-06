'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AlertCircle } from 'lucide-react'
import { buttonPress } from '@/lib/animation'
import { slideVariants } from './shared'
import { FormMessage } from '@/components/ui/form-message'

interface Step1Props {
  direction: number;
  locale: string;
  t: (key: string) => string;
  error: string | null;
  shake: boolean;
  loading: boolean;
  fullName: string;
  setFullName: (val: string) => void;
  email: string;
  setEmail: (val: string) => void;
  password: string;
  setPassword: (val: string) => void;
  fieldErrors?: { email?: string; password?: string; fullName?: string };
  setFieldErrors?: React.Dispatch<React.SetStateAction<{ email?: string; password?: string; fullName?: string }>>;
  onSubmit: (e: React.FormEvent) => void;
}

export function Step1Account({
  direction, locale, t, error, shake, loading,
  fullName, setFullName, email, setEmail, password, setPassword,
  fieldErrors = {}, setFieldErrors, onSubmit
}: Step1Props) {
  return (
    <motion.div
      key="step1"
      custom={direction}
      variants={slideVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="w-full absolute inset-x-0"
    >
      <div className="space-y-2 mb-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground">{t('auth.proSignupTitle')}</h1>
        <p className="text-muted-foreground">{t('auth.proSignupDesc')}</p>
      </div>
      <form onSubmit={onSubmit} className={`space-y-4 ${shake ? 'animate-shake' : ''}`}>
        {error && <FormMessage message={error} type="error" />}
        <div className="space-y-2">
          <Label htmlFor="fullName" className="font-semibold">{t('auth.fullNameLabel')}</Label>
          <Input 
            id="fullName" 
            placeholder={t('auth.fullNamePlaceholderPro')} 
            value={fullName} 
            onChange={e => {
              setFullName(e.target.value)
              if (fieldErrors?.fullName && setFieldErrors) setFieldErrors(prev => ({ ...prev, fullName: undefined }))
            }} 
            className={fieldErrors?.fullName ? "border-destructive focus-visible:ring-destructive" : "h-12 px-4 rounded-xl bg-muted/50 border-transparent focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20"} 
          />
          <FormMessage message={fieldErrors?.fullName} type="error" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email" className="font-semibold">{t('auth.emailLabel')}</Label>
          <Input 
            id="email" 
            type="email" 
            placeholder={t('auth.proEmailPlaceholder')} 
            value={email} 
            onChange={e => {
              setEmail(e.target.value)
              if (fieldErrors?.email && setFieldErrors) setFieldErrors(prev => ({ ...prev, email: undefined }))
            }} 
            className={fieldErrors?.email ? "border-destructive focus-visible:ring-destructive" : "h-12 px-4 rounded-xl bg-muted/50 border-transparent focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20"} 
          />
          <FormMessage message={fieldErrors?.email} type="error" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password" className="font-semibold">{t('auth.passwordLabel')}</Label>
          <Input 
            id="password" 
            type="password" 
            placeholder={t('auth.passwordPlaceholder')} 
            value={password} 
            onChange={e => {
              setPassword(e.target.value)
              if (fieldErrors?.password && setFieldErrors) setFieldErrors(prev => ({ ...prev, password: undefined }))
            }} 
            className={fieldErrors?.password ? "border-destructive focus-visible:ring-destructive" : "h-12 px-4 rounded-xl bg-muted/50 border-transparent focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20"} 
          />
          <FormMessage message={fieldErrors?.password} type="error" />
        </div>
        <motion.div {...buttonPress} className="pt-2">
          <Button
            type="submit"
            className="w-full h-12 text-base font-bold rounded-xl shadow-lg shadow-primary/25"
            disabled={loading}
          >
            {loading ? t('auth.creatingAccountBtn') : t('auth.continueBtn')}
          </Button>
        </motion.div>
      </form>
      <div className="mt-6 text-center text-sm text-muted-foreground">
        {t('auth.alreadyHaveProAccount')}{' '}
        <Link href={`/${locale}/login/professional`} className="text-primary font-bold hover:underline">
          {t('auth.loginLink')}
        </Link>
      </div>
      <div className="mt-4 pt-4 border-t border-border text-center text-sm text-muted-foreground">
        {t('auth.lookingForPro')}{' '}
        <Link href={`/${locale}/signup`} className="text-accent font-bold hover:underline">
          {t('auth.registerCustomerLink')}
        </Link>
      </div>
    </motion.div>
  )
}
