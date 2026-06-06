'use client'

import { use, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Shield, LogOut, CheckCircle2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useTranslation } from '@/components/providers/I18nProvider'
import { AuthSplitLayout } from '@/components/layout/AuthSplitLayout'
import { AnimatePresence } from 'framer-motion'

import { Step1Account } from '@/components/auth/pro-signup/Step1Account'
import { Step2BasicInfo } from '@/components/auth/pro-signup/Step2BasicInfo'
import { Step3Categories } from '@/components/auth/pro-signup/Step3Categories'
import { Step4Legal } from '@/components/auth/pro-signup/Step4Legal'
import { Step5Success } from '@/components/auth/pro-signup/Step5Success'

export default function ProfessionalSignupPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = use(params)
  const router = useRouter()
  const supabase = createClient()
  const { t } = useTranslation()

  // Durum Yönetimi
  const [step, setStep] = useState(1)
  const [direction, setDirection] = useState(1) // 1: forward, -1: backward
  const [loading, setLoading] = useState(false)
  const [authChecked, setAuthChecked] = useState(false)
  const [roleConflict, setRoleConflict] = useState(false)
  const [alreadyOnboarded, setAlreadyOnboarded] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [shake, setShake] = useState(false)

  // Step 1: Hesap Oluşturma
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  // Step 2: Temel bilgiler
  const [displayName, setDisplayName] = useState('')
  const [bio, setBio] = useState('')
  const [phone, setPhone] = useState('')
  const [city, setCity] = useState('')
  const [postalCode, setPostalCode] = useState('')

  // Step 3: Kategoriler & diller
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(['NL'])

  // Step 4: KBO & doğrulama
  const [kboNumber, setKboNumber] = useState('')
  const [btwNumber, setBtwNumber] = useState('')
  const [termsAccepted, setTermsAccepted] = useState(false)

  // Local Storage Load
  useEffect(() => {
    const saved = localStorage.getItem('draft_pro_signup')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        if (parsed.displayName) setDisplayName(parsed.displayName)
        if (parsed.bio) setBio(parsed.bio)
        if (parsed.phone) setPhone(parsed.phone)
        if (parsed.city) setCity(parsed.city)
        if (parsed.postalCode) setPostalCode(parsed.postalCode)
        if (parsed.selectedCategories) setSelectedCategories(parsed.selectedCategories)
        if (parsed.selectedLanguages) setSelectedLanguages(parsed.selectedLanguages)
        if (parsed.kboNumber) setKboNumber(parsed.kboNumber)
        if (parsed.btwNumber) setBtwNumber(parsed.btwNumber)
        if (parsed.termsAccepted) setTermsAccepted(parsed.termsAccepted)
      } catch (e) {}
    }
  }, [])

  // Local Storage Save
  useEffect(() => {
    if (step >= 2) {
      const draft = { displayName, bio, phone, city, postalCode, selectedCategories, selectedLanguages, kboNumber, btwNumber, termsAccepted, step }
      localStorage.setItem('draft_pro_signup', JSON.stringify(draft))
    }
  }, [displayName, bio, phone, city, postalCode, selectedCategories, selectedLanguages, kboNumber, btwNumber, termsAccepted, step])

  const handleNextStep = (nextStep: number) => {
    setDirection(1)
    setStep(nextStep)
  }

  const handlePrevStep = (prevStep: number) => {
    setDirection(-1)
    setStep(prevStep)
  }

  const handleStep2Next = () => {
    let hasError = false
    const newErrors: Record<string, string> = {}
    if (!displayName.trim()) { newErrors.displayName = t('errors.requiredField'); hasError = true }
    if (!phone.trim()) { newErrors.phone = t('errors.requiredField'); hasError = true }
    if (!city.trim()) { newErrors.city = t('errors.requiredField'); hasError = true }
    if (!postalCode.trim()) { newErrors.postalCode = t('errors.requiredField'); hasError = true }

    if (hasError) {
      setFieldErrors(newErrors)
      setShake(true)
      setTimeout(() => setShake(false), 500)
      return
    }
    setFieldErrors({})
    handleNextStep(3)
  }

  const handleStep3Next = () => {
    if (selectedCategories.length === 0) {
      setFieldErrors({ categories: t('errors.selectAtLeastOneCategory') })
      setShake(true)
      setTimeout(() => setShake(false), 500)
      return
    }
    setFieldErrors({})
    handleNextStep(4)
  }

  // Oturum ve Rol Kontrolü
  useEffect(() => {
    async function checkUser() {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single()

        if (profile) {
          if (profile.role === 'CUSTOMER') {
            setRoleConflict(true)
          } else if (profile.role === 'PROFESSIONAL' || profile.role === 'ADMIN') {
            const { data: professional } = await supabase
              .from('professionals')
              .select('id')
              .eq('user_id', user.id)
              .single()

            if (professional) {
              setAlreadyOnboarded(true)
              router.push(`/${locale}/feed`)
            } else {
              const saved = localStorage.getItem('draft_pro_signup')
              let savedStep = 2
              if (saved) {
                try {
                  const parsed = JSON.parse(saved)
                  if (parsed.step && parsed.step > 2 && parsed.step < 5) {
                    savedStep = parsed.step
                  }
                } catch (e) {}
              }
              setStep(savedStep)
            }
          }
        }
      } else {
        setStep(1)
      }
      setAuthChecked(true)
    }
    checkUser()
  }, [locale, router, supabase])

  const handleLogoutAndRestart = async () => {
    setLoading(true)
    await supabase.auth.signOut()
    localStorage.removeItem('draft_pro_signup')
    setRoleConflict(false)
    setAlreadyOnboarded(false)
    setEmail('')
    setPassword('')
    setFullName('')
    setStep(1)
    setLoading(false)
    router.refresh()
  }

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setFieldErrors({})

    let hasErrors = false
    const newFieldErrors: Record<string, string> = {}

    if (!fullName) {
      newFieldErrors.fullName = t('errors.requiredField')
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
          role: 'PROFESSIONAL'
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

    if (data.user) {
      handleNextStep(2)
    } else {
      setError(t('auth.unauthorizedOnboardUnexpected'))
      setShake(true)
      setTimeout(() => setShake(false), 500)
    }
    setLoading(false)
  }

  const toggleCategory = (slug: string) => {
    setSelectedCategories(prev => {
      const next = prev.includes(slug) ? prev.filter(c => c !== slug) : [...prev, slug]
      if (next.length > 0 && fieldErrors.categories) {
        setFieldErrors(e => ({ ...e, categories: '' }))
      }
      return next
    })
  }

  const toggleLanguage = (code: string) => {
    setSelectedLanguages(prev =>
      prev.includes(code) ? prev.filter(l => l !== code) : [...prev, code]
    )
  }

  const handleSubmitProfile = async () => {
    if (!termsAccepted) {
      setFieldErrors({ termsAccepted: t('errors.acceptTermsRequired') })
      setShake(true)
      setTimeout(() => setShake(false), 500)
      return
    }
    
    setLoading(true)
    setError(null)

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        setError(t('auth.unauthorizedOnboardSession'))
        setLoading(false)
        return
      }

      await supabase
        .from('profiles')
        .update({ role: 'PROFESSIONAL' })
        .eq('id', user.id)

      const { data: professional, error: proError } = await supabase
        .from('professionals')
        .insert({
          user_id: user.id,
          display_name: displayName,
          bio,
          phone,
          city,
          postal_code: postalCode,
          languages: selectedLanguages,
          kbo_number: kboNumber || null,
          btw_number: btwNumber || null,
          is_active: false,
        })
        .select('id')
        .single()

      if (proError) {
        setError(t('auth.unauthorizedOnboardError') + proError.message)
        setLoading(false)
        return
      }

      if (professional && selectedCategories.length > 0) {
        const { data: cats } = await supabase
          .from('service_categories')
          .select('id, slug')
          .in('slug', selectedCategories)

        if (cats && cats.length > 0) {
          const links = cats.map(cat => ({
            professional_id: professional.id,
            category_id: cat.id,
          }))
          await supabase.from('professional_categories').insert(links)
        }
      }

      localStorage.removeItem('draft_pro_signup')
      handleNextStep(5)
    } catch (err) {
      setError(t('auth.unauthorizedOnboardUnexpected'))
    }

    setLoading(false)
  }

  if (!authChecked) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50 min-h-screen">
        <div className="animate-pulse text-gray-500 font-medium">{t('auth.loadingText')}</div>
      </div>
    )
  }

  if (roleConflict) {
    return (
      <AuthSplitLayout locale={locale} imageSrc="/images/pro_auth_bg.png" reverse>
        <Card className="w-full max-w-md shadow-xl border-0">
          <CardHeader className="space-y-1 text-center pb-2">
            <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center">
              <Shield className="h-6 w-6 text-destructive" />
            </div>
            <CardTitle className="text-xl font-bold text-destructive">{t('auth.roleConflictTitle')}</CardTitle>
            <CardDescription className="text-sm">
              {t('auth.roleConflictDesc')}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-destructive/5 rounded-xl text-sm text-destructive leading-relaxed">
              {t('auth.roleConflictDetail')}
            </div>
            <Button
              className="w-full h-11 bg-destructive hover:bg-destructive/90 text-white rounded-lg flex items-center justify-center gap-2"
              onClick={handleLogoutAndRestart}
              disabled={loading}
            >
              <LogOut className="h-4 w-4" /> {t('auth.logoutAndRestartBtn')}
            </Button>
            <Link href={`/${locale}`} className="block text-center text-sm text-muted-foreground hover:underline">
              {t('auth.backToHomeBtn')}
            </Link>
          </CardContent>
        </Card>
      </AuthSplitLayout>
    )
  }

  if (alreadyOnboarded) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50 min-h-screen">
        <div className="text-gray-500 font-medium">{t('auth.redirectingToFeed')}</div>
      </div>
    )
  }

  return (
    <AuthSplitLayout
      locale={locale}
      imageSrc="/images/pro_auth_bg.png"
      quote={t('auth.signupProQuote')}
      quoteAuthor={t('auth.signupProQuoteAuthor')}
      reverse
    >
      <div className="w-full space-y-8 max-w-md mx-auto">
        {step < 5 && (
          <div className="flex items-center gap-2 mb-2">
            {[1, 2, 3, 4].map((s) => (
              <div key={s} className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                  step > s ? 'bg-primary text-primary-foreground' :
                  step === s ? 'bg-accent text-accent-foreground shadow-lg shadow-accent/30' :
                  'bg-muted text-muted-foreground'
                }`}>
                  {step > s ? <CheckCircle2 className="h-4 w-4" /> : s}
                </div>
                {s < 4 && <div className={`w-8 sm:w-12 h-1 rounded-full transition-colors duration-300 ${step > s ? 'bg-primary' : 'bg-muted'}`} />}
              </div>
            ))}
          </div>
        )}

        <div className="relative min-h-[400px]">
          <AnimatePresence mode="wait" custom={direction}>
            {step === 1 && (
              <Step1Account
                direction={direction}
                locale={locale}
                t={t}
                error={error}
                shake={shake}
                loading={loading}
                fullName={fullName}
                setFullName={setFullName}
                email={email}
                setEmail={setEmail}
                password={password}
                setPassword={setPassword}
                fieldErrors={fieldErrors}
                setFieldErrors={setFieldErrors}
                onSubmit={handleCreateAccount}
              />
            )}

            {step === 2 && (
              <Step2BasicInfo
                direction={direction}
                t={t}
                error={error}
                shake={shake}
                displayName={displayName}
                setDisplayName={setDisplayName}
                bio={bio}
                setBio={setBio}
                phone={phone}
                setPhone={setPhone}
                city={city}
                setCity={setCity}
                postalCode={postalCode}
                setPostalCode={setPostalCode}
                fieldErrors={fieldErrors}
                setFieldErrors={setFieldErrors}
                onNext={handleStep2Next}
              />
            )}

            {step === 3 && (
              <Step3Categories
                direction={direction}
                t={t}
                shake={shake}
                selectedCategories={selectedCategories}
                toggleCategory={toggleCategory}
                selectedLanguages={selectedLanguages}
                toggleLanguage={toggleLanguage}
                fieldErrors={fieldErrors}
                onNext={handleStep3Next}
                onPrev={() => handlePrevStep(2)}
              />
            )}

            {step === 4 && (
              <Step4Legal
                direction={direction}
                t={t}
                error={error}
                shake={shake}
                loading={loading}
                kboNumber={kboNumber}
                setKboNumber={setKboNumber}
                btwNumber={btwNumber}
                setBtwNumber={setBtwNumber}
                termsAccepted={termsAccepted}
                setTermsAccepted={setTermsAccepted}
                fieldErrors={fieldErrors}
                setFieldErrors={setFieldErrors}
                onSubmit={handleSubmitProfile}
                onPrev={() => handlePrevStep(3)}
              />
            )}

            {step === 5 && (
              <Step5Success
                direction={direction}
                locale={locale}
                t={t}
              />
            )}
          </AnimatePresence>
        </div>
      </div>
    </AuthSplitLayout>
  )
}