'use client'

import { use, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Wrench, ArrowLeft, ArrowRight, CheckCircle2, Zap, Key, Paintbrush, Hammer, Shield, Thermometer, Sparkles, Home, LogOut, AlertCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useTranslation } from '@/lib/i18n'
import { AuthSplitLayout } from '@/components/layout/AuthSplitLayout'
import { motion, AnimatePresence } from 'framer-motion'
import { buttonPress } from '@/lib/animation'

const CATEGORIES = [
  { slug: 'electrician', icon: Zap, label: 'Elektrikçi', color: 'bg-amber-100 text-amber-700 border-amber-200' },
  { slug: 'plumber', icon: Wrench, label: 'Tesisatçı', color: 'bg-blue-100 text-blue-700 border-blue-200' },
  { slug: 'painter', icon: Paintbrush, label: 'Boyacı', color: 'bg-pink-100 text-pink-700 border-pink-200' },
  { slug: 'carpenter', icon: Hammer, label: 'Doğramacı', color: 'bg-orange-100 text-orange-700 border-orange-200' },
  { slug: 'locksmith', icon: Key, label: 'Çilingir', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  { slug: 'hvac', icon: Thermometer, label: 'Klima Teknisyeni', color: 'bg-red-100 text-red-700 border-red-200' },
  { slug: 'cleaning', icon: Sparkles, label: 'Temizlikçi', color: 'bg-cyan-100 text-cyan-700 border-cyan-200' },
  { slug: 'renovation', icon: Home, label: 'Tadilat', color: 'bg-violet-100 text-violet-700 border-violet-200' },
]

const LANGUAGES = [
  { code: 'NL', label: 'Nederlands' },
  { code: 'FR', label: 'Français' },
  { code: 'EN', label: 'English' },
  { code: 'TR', label: 'Türkçe' },
  { code: 'AR', label: 'العربية' },
  { code: 'DE', label: 'Deutsch' },
]

const slideVariants: any = {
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

export default function ProfessionalSignupPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = use(params)
  const router = useRouter()
  const supabase = createClient()
  const t = useTranslation(locale)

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

  const handleNextStep = (nextStep: number) => {
    setDirection(1)
    setStep(nextStep)
  }

  const handlePrevStep = (prevStep: number) => {
    setDirection(-1)
    setStep(prevStep)
  }

  // Oturum ve Rol Kontrolü
  useEffect(() => {
    async function checkUser() {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        // Profil bilgisini çek
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single()

        if (profile) {
          if (profile.role === 'CUSTOMER') {
            // Müşteri ise usta olamaz
            setRoleConflict(true)
          } else if (profile.role === 'PROFESSIONAL' || profile.role === 'ADMIN') {
            // Usta ise onboard edilmiş mi kontrol et
            const { data: professional } = await supabase
              .from('professionals')
              .select('id')
              .eq('user_id', user.id)
              .single()

            if (professional) {
              setAlreadyOnboarded(true)
              router.push(`/${locale}/feed`)
            } else {
              // Usta rolü var ama onboarding yarım kalmış -> Step 2'ye geç
              setStep(2)
            }
          }
        }
      } else {
        // Oturum yok, baştan hesap açacak
        setStep(1)
      }
      setAuthChecked(true)
    }
    checkUser()
  }, [locale, router, supabase])

  // Çıkış ve Sıfırlama
  const handleLogoutAndRestart = async () => {
    setLoading(true)
    await supabase.auth.signOut()
    setRoleConflict(false)
    setAlreadyOnboarded(false)
    setEmail('')
    setPassword('')
    setFullName('')
    setStep(1)
    setLoading(false)
    router.refresh()
  }

  // Usta Hesabı Oluşturma (Step 1)
  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          role: 'PROFESSIONAL' // Trigger'a giden rol bilgisi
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
    setSelectedCategories(prev =>
      prev.includes(slug) ? prev.filter(c => c !== slug) : [...prev, slug]
    )
  }

  const toggleLanguage = (code: string) => {
    setSelectedLanguages(prev =>
      prev.includes(code) ? prev.filter(l => l !== code) : [...prev, code]
    )
  }

  // Onboarding Tamamlama (Step 4 -> Step 5)
  const handleSubmitProfile = async () => {
    setLoading(true)
    setError(null)

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        setError(t('auth.unauthorizedOnboardSession'))
        setLoading(false)
        return
      }

      // Güvenlik amaçlı: profiles tablosundaki rolün PROFESSIONAL olmasını garanti et
      await supabase
        .from('profiles')
        .update({ role: 'PROFESSIONAL' })
        .eq('id', user.id)

      // 1. Professional kaydı oluştur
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
          is_active: false, // Admin onayı bekleniyor
        })
        .select('id')
        .single()

      if (proError) {
        setError(t('auth.unauthorizedOnboardError') + proError.message)
        setLoading(false)
        return
      }

      // 2. Seçilen kategorileri kaydet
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

      // 3. Başarılı — Step 5 (bekleme ekranı)
      handleNextStep(5)
    } catch (err) {
      setError(t('auth.unauthorizedOnboardUnexpected'))
    }

    setLoading(false)
  }

  // Sayfa yüklenme aşaması
  if (!authChecked) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50 min-h-screen">
        <div className="animate-pulse text-gray-500 font-medium">{t('auth.loadingText')}</div>
      </div>
    )
  }

  // Rol Çatışması Durumu (Müşteri usta kaydı yapamaz)
  if (roleConflict) {
    return (
      <AuthSplitLayout
        locale={locale}
        imageSrc="/images/pro_auth_bg.png"
        reverse
      >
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
        {/* Progress Steps */}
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
            {/* STEP 1: Hesap Oluşturma */}
            {step === 1 && (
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
                <form onSubmit={handleCreateAccount} className={`space-y-4 ${shake ? 'animate-shake' : ''}`}>
                  {error && (
                    <div className="flex items-start gap-3 p-4 text-sm text-destructive bg-destructive/10 rounded-xl border border-destructive/20">
                      <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                      <p>{error}</p>
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label htmlFor="fullName" className="font-semibold">{t('auth.fullNameLabel')}</Label>
                    <Input id="fullName" placeholder={t('auth.fullNamePlaceholderPro')} value={fullName} onChange={e => setFullName(e.target.value)} required className="h-12 px-4 rounded-xl bg-muted/50 border-transparent focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email" className="font-semibold">{t('auth.emailLabel')}</Label>
                    <Input id="email" type="email" placeholder={t('auth.proEmailPlaceholder')} value={email} onChange={e => setEmail(e.target.value)} required className="h-12 px-4 rounded-xl bg-muted/50 border-transparent focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password" className="font-semibold">{t('auth.passwordLabel')}</Label>
                    <Input id="password" type="password" placeholder={t('auth.passwordPlaceholder')} value={password} onChange={e => setPassword(e.target.value)} required minLength={6} className="h-12 px-4 rounded-xl bg-muted/50 border-transparent focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20" />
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
            )}

            {/* STEP 2: Temel Bilgiler */}
            {step === 2 && (
              <motion.div
                key="step2"
                custom={direction}
                variants={slideVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="w-full absolute inset-x-0"
              >
                <div className="space-y-2 mb-6">
                  <h2 className="text-2xl font-bold tracking-tight">{t('auth.proOnboardTitleStep2')}</h2>
                  <p className="text-muted-foreground">{t('auth.proOnboardDescStep2')}</p>
                </div>
                <div className="space-y-4">
                  {error && (
                    <div className="flex items-start gap-3 p-4 text-sm text-destructive bg-destructive/10 rounded-xl border border-destructive/20">
                      <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                      <p>{error}</p>
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label htmlFor="displayName" className="font-semibold">{t('auth.proDisplayNameLabel')}</Label>
                    <Input id="displayName" placeholder={t('auth.proDisplayNamePlaceholder')} value={displayName} onChange={e => setDisplayName(e.target.value)} required className="h-11 px-4 rounded-xl bg-muted/50 border-transparent focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bio" className="font-semibold">{t('auth.proBioLabel')}</Label>
                    <Textarea id="bio" placeholder={t('auth.proBioPlaceholder')} value={bio} onChange={e => setBio(e.target.value)} rows={3} className="px-4 py-3 rounded-xl bg-muted/50 border-transparent focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20 resize-none" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="font-semibold">{t('auth.proPhoneLabel')}</Label>
                    <Input id="phone" placeholder={t('auth.proPhonePlaceholder')} value={phone} onChange={e => setPhone(e.target.value)} required className="h-11 px-4 rounded-xl bg-muted/50 border-transparent focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="city" className="font-semibold">{t('auth.proCityLabel')}</Label>
                      <Input id="city" placeholder={t('auth.proCityPlaceholder')} value={city} onChange={e => setCity(e.target.value)} required className="h-11 px-4 rounded-xl bg-muted/50 border-transparent focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="postalCode" className="font-semibold">{t('auth.proPostalLabel')}</Label>
                      <Input id="postalCode" placeholder={t('auth.proPostalPlaceholder')} value={postalCode} onChange={e => setPostalCode(e.target.value)} required className="h-11 px-4 rounded-xl bg-muted/50 border-transparent focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20" />
                    </div>
                  </div>
                  <motion.div {...buttonPress} className="pt-2">
                    <Button
                      className="w-full h-11 text-base font-bold rounded-xl shadow-lg shadow-primary/25"
                      disabled={!displayName || !phone || !city || !postalCode}
                      onClick={() => handleNextStep(3)}
                    >
                      {t('auth.continueBtn')} <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </motion.div>
                </div>
              </motion.div>
            )}

            {/* STEP 3: Kategoriler & Diller */}
            {step === 3 && (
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
                <div className="space-y-6">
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
                                : 'border-border/50 bg-muted/30 hover:border-border text-foreground'
                            }`}
                          >
                            <cat.icon className="h-4 w-4 shrink-0" />
                            {t('cat' + cat.slug.charAt(0).toUpperCase() + cat.slug.slice(1))}
                          </button>
                        )
                      })}
                    </div>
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
                    <Button variant="outline" className="flex-1 h-11 rounded-xl font-bold" onClick={() => handlePrevStep(2)}>
                      <ArrowLeft className="mr-2 h-4 w-4" /> {t('auth.backBtn')}
                    </Button>
                    <Button
                      className="flex-1 h-11 rounded-xl font-bold shadow-lg shadow-primary/25"
                      disabled={selectedCategories.length === 0}
                      onClick={() => handleNextStep(4)}
                    >
                      {t('auth.continueBtn')} <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 4: KBO / BTW */}
            {step === 4 && (
              <motion.div
                key="step4"
                custom={direction}
                variants={slideVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="w-full absolute inset-x-0"
              >
                <div className="space-y-2 mb-6">
                  <h2 className="text-2xl font-bold tracking-tight">{t('auth.proOnboardTitleStep4')}</h2>
                  <p className="text-muted-foreground">{t('auth.proOnboardDescStep4')}</p>
                </div>
                <div className="space-y-4">
                  {error && (
                    <div className="flex items-start gap-3 p-4 text-sm text-destructive bg-destructive/10 rounded-xl border border-destructive/20">
                      <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                      <p>{error}</p>
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label htmlFor="kbo" className="font-semibold">{t('auth.proKboLabel')}</Label>
                    <Input id="kbo" placeholder={t('auth.proKboPlaceholder')} value={kboNumber} onChange={e => setKboNumber(e.target.value)} className="h-11 px-4 rounded-xl bg-muted/50 border-transparent focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20" />
                    <p className="text-xs text-muted-foreground mt-1.5 ml-1">{t('auth.proKboHint')}</p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="btw" className="font-semibold">{t('auth.proBtwLabel')}</Label>
                    <Input id="btw" placeholder={t('auth.proBtwPlaceholder')} value={btwNumber} onChange={e => setBtwNumber(e.target.value)} className="h-11 px-4 rounded-xl bg-muted/50 border-transparent focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20" />
                  </div>

                  <div className="flex gap-3 mt-8">
                    <Button variant="outline" className="flex-1 h-11 rounded-xl font-bold" onClick={() => handlePrevStep(3)}>
                      <ArrowLeft className="mr-2 h-4 w-4" /> {t('auth.backBtn')}
                    </Button>
                    <Button
                      className="flex-1 h-11 rounded-xl font-bold shadow-lg shadow-primary/25"
                      disabled={loading}
                      onClick={handleSubmitProfile}
                    >
                      {loading ? t('auth.savingBtn') : t('auth.submitForApprovalBtn')}
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 5: Bekleme Ekranı */}
            {step === 5 && (
              <motion.div
                key="step5"
                custom={direction}
                variants={slideVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="w-full absolute inset-x-0"
              >
                <div className="flex flex-col items-center text-center space-y-6 mt-8">
                  <div className="h-20 w-20 rounded-full bg-accent/10 flex items-center justify-center relative">
                    <div className="absolute inset-0 rounded-full border-4 border-accent/20 border-t-accent animate-spin" />
                    <CheckCircle2 className="h-10 w-10 text-accent relative z-10" />
                  </div>
                  
                  <div className="space-y-2">
                    <h2 className="text-2xl font-bold tracking-tight">{t('auth.proOnboardTitleStep5')}</h2>
                    <p className="text-muted-foreground max-w-[320px] mx-auto">
                      {t('auth.proOnboardDescStep5')}
                    </p>
                  </div>

                  <div className="p-5 bg-muted/50 rounded-2xl text-sm text-foreground space-y-3 w-full text-left">
                    <div className="flex items-center gap-3">
                      <div className="h-2 w-2 rounded-full bg-accent" />
                      <p>{t('auth.proOnboardInfoTime')}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="h-2 w-2 rounded-full bg-accent" />
                      <p>{t('auth.proOnboardInfoEmail')}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="h-2 w-2 rounded-full bg-accent" />
                      <p>{t('auth.proOnboardInfoTokens')}</p>
                    </div>
                  </div>

                  <Link href={`/${locale}`} className="w-full">
                    <Button className="w-full h-11 rounded-xl font-bold" variant="outline">
                      {t('auth.backToHomeBtn')}
                    </Button>
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </AuthSplitLayout>
  )
}