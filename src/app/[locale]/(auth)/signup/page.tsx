'use client'

import { use, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createClient } from '@/lib/supabase/client'
import { useTranslation } from '@/lib/i18n'
import { AuthSplitLayout } from '@/components/layout/AuthSplitLayout'
import { motion } from 'framer-motion'
import { staggerContainer, fadeInUp, buttonPress } from '@/lib/animation'
import { AlertCircle, ArrowRight } from 'lucide-react'

function SignupForm({ locale }: { locale: string }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [shake, setShake] = useState(false)
  const router = useRouter()
  const supabase = createClient()
  const t = useTranslation(locale)

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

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
      setError(signUpError.message)
      setShake(true)
      setTimeout(() => setShake(false), 500)
      setLoading(false)
      return
    }

    // Kayıt başarılı — müşteri paneline yönlendir
    router.push(`/${locale}/jobs`)
    router.refresh()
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
          {error && (
            <div className="flex items-start gap-3 p-4 text-sm text-destructive bg-destructive/10 rounded-xl border border-destructive/20">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
              <p>{error}</p>
            </div>
          )}

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fullName" className="font-semibold">{t('auth.fullNameLabel')}</Label>
              <Input
                id="fullName"
                placeholder={t('auth.fullNamePlaceholder')}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="h-12 px-4 rounded-xl bg-muted/50 border-transparent focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20 transition-all"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="phone" className="font-semibold">{t('auth.phoneLabel')}</Label>
              <Input
                id="phone"
                type="tel"
                placeholder={t('auth.phonePlaceholder')}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className="h-12 px-4 rounded-xl bg-muted/50 border-transparent focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20 transition-all"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="font-semibold">{t('auth.emailLabel')}</Label>
              <Input
                id="email"
                type="email"
                placeholder={t('auth.emailPlaceholder')}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-12 px-4 rounded-xl bg-muted/50 border-transparent focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20 transition-all"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="font-semibold">{t('auth.passwordLabel')}</Label>
              <Input
                id="password"
                type="password"
                placeholder={t('auth.passwordPlaceholder')}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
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