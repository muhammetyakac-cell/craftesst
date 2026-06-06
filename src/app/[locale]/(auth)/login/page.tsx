'use client'

import { use, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { SmartInput } from "@/components/forms/SmartInput"
import { Label } from "@/components/ui/label"
import { createClient } from '@/lib/supabase/client'
import { useTranslation } from '@/components/providers/I18nProvider'
import { AuthSplitLayout } from '@/components/layout/AuthSplitLayout'
import { ArrowRight } from 'lucide-react'
import { motion } from 'framer-motion'
import { staggerContainer, fadeInUp, buttonPress } from '@/lib/animation'
import { FormMessage } from '@/components/ui/form-message'

export default function LoginPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = use(params)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({})
  const [shake, setShake] = useState(false)
  const router = useRouter()
  const supabase = createClient()
  const { t } = useTranslation()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setFieldErrors({})

    let hasErrors = false
    const newFieldErrors: { email?: string; password?: string } = {}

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
    }

    if (hasErrors) {
      setFieldErrors(newFieldErrors)
      setShake(true)
      setTimeout(() => setShake(false), 500)
      setLoading(false)
      return
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (signInError) {
      if (signInError.message.includes('Invalid login credentials')) {
        setError(t('errors.invalidCredentials'))
      } else {
        setError(signInError.message)
      }
      setShake(true)
      setTimeout(() => setShake(false), 500)
      setLoading(false)
      return
    }

    // Oturum açan kullanıcının rolünü kontrol et
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setError(t('auth.sessionError'))
      setLoading(false)
      return
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (profile && profile.role === 'PROFESSIONAL') {
      // Usta hesabı bu sayfadan giremez
      await supabase.auth.signOut()
      setError(t('auth.proLoginRequired'))
      setShake(true)
      setTimeout(() => setShake(false), 500)
      setLoading(false)
      return
    }

    // Başarılı giriş -> Rolüne göre yönlendir
    if (profile && profile.role === 'ADMIN') {
      router.push(`/${locale}/admin`)
    } else {
      router.push(`/${locale}/jobs`)
    }
    router.refresh()
  }

  return (
    <AuthSplitLayout
      locale={locale}
      imageSrc="/images/customer_auth_bg.png"
      quote={t('auth.customerQuote')}
      quoteAuthor={t('auth.customerQuoteAuthor')}
    >
      <motion.div 
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        className="w-full space-y-8"
      >
        <motion.div variants={fadeInUp} className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">{t('auth.customerLoginTitle')}</h1>
          <p className="text-muted-foreground">{t('auth.customerLoginDesc')}</p>
        </motion.div>

        <motion.form 
          variants={fadeInUp}
          onSubmit={handleLogin} 
          className={`space-y-5 ${shake ? 'animate-shake' : ''}`}
        >
          {error && <FormMessage message={error} type="error" />}

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="font-semibold">{t('auth.emailLabel')}</Label>
              <SmartInput
                id="email"
                type="email"
                placeholder={t('auth.emailPlaceholder')}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (fieldErrors.email) setFieldErrors(prev => ({ ...prev, email: undefined }))
                }}
                error={fieldErrors.email}
                success={email.length > 0 && !fieldErrors.email}
                className="h-12 px-4 rounded-xl bg-muted/50 border-transparent focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20 transition-all"
              />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="font-semibold">{t('auth.passwordLabel')}</Label>
                <Link href={`/${locale}/login`} className="text-sm font-medium text-primary hover:text-primary/80 transition-colors">
                  Şifremi Unuttum
                </Link>
              </div>
              <SmartInput
                id="password"
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  if (fieldErrors.password) setFieldErrors(prev => ({ ...prev, password: undefined }))
                }}
                error={fieldErrors.password}
                className="h-12 px-4 rounded-xl bg-muted/50 border-transparent focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20 transition-all"
              />
            </div>
          </div>

          <motion.div {...buttonPress}>
            <Button
              type="submit"
              className="w-full h-12 text-base font-bold rounded-xl shadow-lg shadow-primary/25 group"
              disabled={loading}
            >
              {loading ? t('auth.loggingInBtn') : t('auth.loginBtn')}
              {!loading && <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />}
            </Button>
          </motion.div>
        </motion.form>

        <motion.div variants={fadeInUp} className="pt-6 border-t border-border space-y-4 text-center">
          <p className="text-sm text-muted-foreground">
            {t('auth.noAccount')}{' '}
            <Link href={`/${locale}/signup`} className="font-bold text-primary hover:underline">
              {t('auth.registerLink')}
            </Link>
          </p>
          
          <div className="p-4 bg-accent/5 border border-accent/10 rounded-2xl">
            <p className="text-sm text-muted-foreground">
              {t('auth.areYouPro')}{' '}
              <Link href={`/${locale}/login/professional`} className="font-bold text-accent hover:underline">
                {t('auth.proLoginLink')}
              </Link>
            </p>
          </div>
        </motion.div>
      </motion.div>
    </AuthSplitLayout>
  )
}