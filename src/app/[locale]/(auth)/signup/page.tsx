'use client'

import { use, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createClient } from '@/lib/supabase/client'
import { useTranslation } from '@/components/providers/I18nProvider'
import { AuthSplitLayout } from '@/components/layout/AuthSplitLayout'
import { motion } from 'framer-motion'
import { staggerContainer, fadeInUp, buttonPress } from '@/lib/animation'
import { ArrowRight } from 'lucide-react'
import { FormMessage } from '@/components/ui/form-message'

function SignupForm({ locale }: { locale: string }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string; fullName?: string; phone?: string }>({})
  const [shake, setShake] = useState(false)
  const router = useRouter()
  const supabase = createClient()
  const { t } = useTranslation()

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(null)
    setFieldErrors({})

    let hasErrors = false
    const newFieldErrors: { email?: string; password?: string; fullName?: string; phone?: string } = {}

    if (!fullName) {
      newFieldErrors.fullName = t('errors.requiredField')
      hasErrors = true
    }
    
    if (!phone) {
      newFieldErrors.phone = t('errors.requiredField')
      hasErrors = true
    }

    if (!email) {
      newFieldErrors.email = t('errors.requiredField')
      hasErrors = true
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newFieldErrors.email = t('errors.invalidEmail')
      hasErrors = true
    }

    if (!password) {
      newFieldErrors.password = t('errors.requiredField')
      hasErrors = true
    } else if (password.length < 6) {
      newFieldErrors.password = t('errors.passwordTooShort')
      hasErrors = true
    }

    if (hasErrors) {
      setFieldErrors(newFieldErrors)
      setShake(true)
      setTimeout(() => setShake(false), 500)
      setLoading(false)
      return
    }

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          phone: phone,
          role: 'CUSTOMER'
        }
      }
    })

    if (signUpError) {
      if (signUpError.message.includes('already registered')) {
        setError(t('errors.emailAlreadyInUse'))
      } else {
        setError(signUpError.message)
      }
      setShake(true)
      setTimeout(() => setShake(false), 500)
      setLoading(false)
      return
    }

    // Başarılı kayıt — yeşil animasyon göster ve yönlendir
    setSuccess(t('errors.successRegistration'))
    setTimeout(() => {
      router.push(`/${locale}/jobs`)
      router.refresh()
    }, 1500)
  }

  return (
    <AuthSplitLayout
      locale={locale}
      imageSrc="/images/customer_auth_bg.png"
      quote={t('auth.signupCustomerQuote')}
      quoteAuthor={t('auth.signupCustomerQuoteAuthor')}
      reverse
    >
      <motion.div 
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        className="w-full space-y-8"
      >
        <motion.div variants={fadeInUp} className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">{t('auth.customerSignupTitle')}</h1>
          <p className="text-muted-foreground">{t('auth.customerSignupDesc')}</p>
        </motion.div>

        <motion.form 
          variants={fadeInUp}
          onSubmit={handleSignup} 
          className={`space-y-5 ${shake ? 'animate-shake' : ''}`}
        >
          {error && <FormMessage message={error} type="error" />}
          {success && <FormMessage message={success} type="success" />}

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fullName" className="font-semibold">{t('auth.fullNameLabel')}</Label>
              <Input
                id="fullName"
                placeholder={t('auth.fullNamePlaceholder')}
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value)
                  if (fieldErrors.fullName) setFieldErrors(prev => ({ ...prev, fullName: undefined }))
                }}
                className={fieldErrors.fullName ? "border-destructive focus-visible:ring-destructive" : "h-12 px-4 rounded-xl bg-muted/50 border-transparent focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20 transition-all"}
              />
              <FormMessage message={fieldErrors.fullName} type="error" />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="phone" className="font-semibold">{t('auth.phoneLabel')}</Label>
              <Input
                id="phone"
                type="tel"
                placeholder={t('auth.phonePlaceholder')}
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value)
                  if (fieldErrors.phone) setFieldErrors(prev => ({ ...prev, phone: undefined }))
                }}
                className={fieldErrors.phone ? "border-destructive focus-visible:ring-destructive" : "h-12 px-4 rounded-xl bg-muted/50 border-transparent focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20 transition-all"}
              />
              <FormMessage message={fieldErrors.phone} type="error" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="font-semibold">{t('auth.emailLabel')}</Label>
              <Input
                id="email"
                type="email"
                placeholder={t('auth.emailPlaceholder')}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (fieldErrors.email) setFieldErrors(prev => ({ ...prev, email: undefined }))
                }}
                className={fieldErrors.email ? "border-destructive focus-visible:ring-destructive" : "h-12 px-4 rounded-xl bg-muted/50 border-transparent focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20 transition-all"}
              />
              <FormMessage message={fieldErrors.email} type="error" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="font-semibold">{t('auth.passwordLabel')}</Label>
              <Input
                id="password"
                type="password"
                placeholder={t('auth.passwordPlaceholder')}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  if (fieldErrors.password) setFieldErrors(prev => ({ ...prev, password: undefined }))
                }}
                className={fieldErrors.password ? "border-destructive focus-visible:ring-destructive" : "h-12 px-4 rounded-xl bg-muted/50 border-transparent focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20 transition-all"}
              />
              <FormMessage message={fieldErrors.password} type="error" />
            </div>
          </div>

          <motion.div {...buttonPress}>
            <Button
              type="submit"
              className="w-full h-12 text-base font-bold rounded-xl shadow-lg shadow-primary/25 group"
              disabled={loading}
            >
              {loading ? t('auth.signingUpBtn') : t('auth.signupBtn')}
              {!loading && <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />}
            </Button>
          </motion.div>
        </motion.form>

        <motion.div variants={fadeInUp} className="pt-6 border-t border-border space-y-4 text-center">
          <p className="text-sm text-muted-foreground">
            {t('auth.alreadyHaveAccount')}{' '}
            <Link href={`/${locale}/login`} className="font-bold text-primary hover:underline">
              {t('auth.loginLink')}
            </Link>
          </p>
          
          <div className="p-4 bg-accent/5 border border-accent/10 rounded-2xl">
            <p className="text-sm text-muted-foreground">
              {t('auth.areYouPro')}{' '}
              <Link href={`/${locale}/signup/professional`} className="font-bold text-accent hover:underline">
                {t('auth.registerProLink')}
              </Link>
            </p>
          </div>
        </motion.div>
      </motion.div>
    </AuthSplitLayout>
  )
}

export default function SignupPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = use(params)
  return <SignupForm locale={locale} />
}