import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { NavBar } from "@/components/layout/NavBar"
import { AnimatedHero } from "@/components/landing/AnimatedHero"
import { AnimatedCategoryGrid } from "@/components/landing/AnimatedCategoryGrid"
import { AnimatedValueProps } from "@/components/landing/AnimatedValueProps"
import { AnimatedHowItWorks } from "@/components/landing/AnimatedHowItWorks"
import { AnimatedSection } from "@/components/animations"
import { 
  Shield, Wrench, MapPin, Laptop, HelpCircle, PhoneCall, Info
} from "lucide-react"
import Link from 'next/link'
import { getTranslator } from '@/lib/i18n'
import { createClient } from '@/lib/supabase/server'

export default async function LandingPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const t = getTranslator(locale)
  const supabase = await createClient()

  // Canlı veritabanı istatistiklerini çek
  const { count: proCount } = await supabase
    .from('professionals')
    .select('*', { count: 'exact', head: true })

  const { count: jobCount } = await supabase
    .from('job_requests')
    .select('*', { count: 'exact', head: true })

  // Fallback / seed değerleri
  const displayProCount = (proCount || 0) > 0 ? proCount! : 1200
  const displayJobCount = (jobCount || 0) > 0 ? jobCount! : 5000

  const categories = [
    { slug: 'electrician', iconName: 'Zap', name: t('catElectrician'), color: 'bg-amber-100 text-amber-700', rating: '4.9', reviews: '1.200+', weeklyRequests: 42 },
    { slug: 'plumber', iconName: 'Wrench', name: t('catPlumber'), color: 'bg-blue-100 text-blue-700', rating: '4.8', reviews: '940+', weeklyRequests: 35 },
    { slug: 'painter', iconName: 'Paintbrush', name: t('catPainter'), color: 'bg-pink-100 text-pink-700', rating: '4.9', reviews: '1.450+', weeklyRequests: 58 },
    { slug: 'carpenter', iconName: 'Hammer', name: t('catCarpenter'), color: 'bg-orange-100 text-orange-700', rating: '4.7', reviews: '620+', weeklyRequests: 19 },
    { slug: 'locksmith', iconName: 'Key', name: t('catLocksmith'), color: 'bg-emerald-100 text-emerald-700', rating: '4.9', reviews: '820+', weeklyRequests: 27 },
    { slug: 'hvac', iconName: 'Thermometer', name: t('catHvac'), color: 'bg-red-100 text-red-700', rating: '4.8', reviews: '410+', weeklyRequests: 15 },
    { slug: 'cleaning', iconName: 'Sparkles', name: t('catCleaning'), color: 'bg-cyan-100 text-cyan-700', rating: '4.7', reviews: '1.800+', weeklyRequests: 64 },
    { slug: 'renovation', iconName: 'Home', name: t('catRenovation'), color: 'bg-violet-100 text-violet-700', rating: '4.8', reviews: '980+', weeklyRequests: 49 },
  ]

  const belgianCities = [
    { name: 'Brüksel (Bruxelles)', code: '1000' },
    { name: 'Antwerp (Antwerpen)', code: '2000' },
    { name: 'Gent (Ghent)', code: '9000' },
    { name: 'Charleroi', code: '6000' },
    { name: 'Liège', code: '4000' },
    { name: 'Brugge (Bruges)', code: '8000' },
  ]

  const features = [
    { iconName: 'Shield', iconBgClass: 'bg-primary/10', iconClass: 'text-primary', title: t('feature1Title'), desc: t('feature1Desc') },
    { iconName: 'Clock', iconBgClass: 'bg-accent/10', iconClass: 'text-accent', title: t('feature2Title'), desc: t('feature2Desc') },
    { iconName: 'Wrench', iconBgClass: 'bg-primary/10', iconClass: 'text-primary', title: t('feature3Title'), desc: t('feature3Desc') },
  ]

  const steps = [
    { number: '1', title: t('step1Title'), desc: t('step1Desc') },
    { number: '2', title: t('step2Title'), desc: t('step2Desc') },
    { number: '3', title: t('step3Title'), desc: t('step3Desc') },
  ]

  return (
    <div className="flex-1 flex flex-col">
      <NavBar />

      {/* Hero Section — Slanted clip-path edge + live stats */}
      <AnimatedHero
        locale={locale}
        badge={t('badge')}
        title={t('title')}
        subtitle={t('subtitle')}
        searchPlaceholder={t('heroSearchPlaceholder')}
        searchBtn={t('heroSearchBtn')}
        proCount={displayProCount}
        jobCount={displayJobCount}
      />

      {/* Haftanın Trend Hizmetleri — Scroll-triggered stagger + hover lift */}
      <section className="px-6 py-20 bg-muted/30 -mt-10 relative z-10">
        <div className="max-w-6xl mx-auto">
          <AnimatedSection as="div" className="text-center md:text-left mb-12">
            <h2 className="text-3xl font-extrabold text-foreground tracking-tight">{t('categories')}</h2>
            <p className="text-muted-foreground mt-2">Belçika'da bu hafta en çok talep gören ev işleri ve bakım hizmetleri.</p>
          </AnimatedSection>

          <AnimatedCategoryGrid categories={categories} locale={locale} />
        </div>
      </section>

      {/* 4 Avantaj Değer Kartları — Stagger + hover lift */}
      <section className="px-6 py-20 bg-background border-t border-b border-border">
        <div className="max-w-6xl mx-auto">
          <AnimatedSection as="div" className="text-center mb-16">
            <h2 className="text-3xl font-extrabold text-foreground">{t('features')}</h2>
          </AnimatedSection>
          <AnimatedValueProps features={features} />
        </div>
      </section>

      {/* Nasıl Çalışır? — Stagger + connecting line */}
      <section className="px-6 py-20 bg-muted/20">
        <div className="max-w-5xl mx-auto">
          <AnimatedSection as="div" className="text-center mb-16">
            <h2 className="text-3xl font-extrabold text-foreground tracking-tight">{t('howItWorksTitle')}</h2>
            <p className="text-muted-foreground mt-2">craftmatch.be ile dilediğiniz ustayı bulmak işte bu kadar basit.</p>
          </AnimatedSection>
          
          <AnimatedHowItWorks steps={steps} />
        </div>
      </section>

      {/* Hizmet veren olarak katıl — Fade in from left */}
      <AnimatedSection as="section" className="px-6 py-12 bg-background">
        <div className="max-w-5xl mx-auto rounded-3xl overflow-hidden bg-blue-950 text-white shadow-2xl grid md:grid-cols-12">
          <div className="md:col-span-5 relative h-64 md:h-auto min-h-[300px]">
            <div 
              className="absolute inset-0 bg-cover bg-center" 
              style={{ backgroundImage: "url('/images/join_pro.png')" }} 
            />
          </div>
          <div className="md:col-span-7 p-8 md:p-12 flex flex-col justify-center space-y-6">
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">{t('joinProTitle')}</h2>
            <p className="text-blue-100 text-base md:text-lg leading-relaxed font-light">
              {t('joinProSubtitle')}
            </p>
            <div className="pt-2">
              <Link href={`/${locale}/signup/professional`}>
                <Button size="lg" className="bg-white hover:bg-blue-50 text-blue-950 font-bold px-8 py-6 rounded-xl shadow-lg transition-transform hover:scale-[1.02]">
                  {t('joinProBtn')}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </AnimatedSection>

      {/* Hayatını Kolaylaştır — Fade in */}
      <AnimatedSection as="section" className="px-6 py-12 bg-background">
        <div className="max-w-5xl mx-auto rounded-3xl overflow-hidden bg-gray-100 text-gray-900 shadow-md grid md:grid-cols-12">
          <div className="md:col-span-7 p-8 md:p-12 flex flex-col justify-center space-y-6">
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-gray-950">{t('simplifyLifeTitle')}</h2>
            <p className="text-gray-600 text-base md:text-lg leading-relaxed font-light">
              {t('simplifyLifeDesc')}
            </p>
            <div className="pt-2">
              <Link href={`/${locale}/signup`}>
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-8 py-6 rounded-xl shadow-lg transition-transform hover:scale-[1.02]">
                  {t('simplifyLifeBtn')}
                </Button>
              </Link>
            </div>
          </div>
          <div className="md:col-span-5 relative h-64 md:h-auto min-h-[300px] order-first md:order-last">
            <div 
              className="absolute inset-0 bg-cover bg-center" 
              style={{ backgroundImage: "url('/images/simplify_life.png')" }} 
            />
          </div>
        </div>
      </AnimatedSection>

      {/* CraftMatch Garantisi — Scale in */}
      <AnimatedSection as="section" className="px-6 py-8 bg-background">
        <div className="max-w-5xl mx-auto bg-accent/10 rounded-2xl p-8 border border-accent/20 flex flex-col md:flex-row items-center gap-6">
          <div className="h-16 w-16 rounded-full bg-accent flex items-center justify-center shrink-0">
            <Shield className="h-8 w-8 text-accent-foreground" aria-hidden="true" />
          </div>
          <div className="space-y-1.5 flex-1 text-center md:text-left">
            <h3 className="font-bold text-foreground text-xl">{t('guaranteeTitle')}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">{t('guaranteeDesc')}</p>
          </div>
          <Link href={`/${locale}/signup`} className="shrink-0">
            <Button size="sm" className="bg-accent hover:bg-accent/90 text-accent-foreground rounded-full font-bold px-5">
              Detaylı Bilgi
            </Button>
          </Link>
        </div>
      </AnimatedSection>

      {/* En Yakın Hizmet Bölgeleri — Fade in */}
      <AnimatedSection as="section" className="px-6 py-12 bg-background">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl font-bold text-foreground mb-6">{t('nearestTitle')}</h2>
          <div className="flex flex-wrap gap-2.5 justify-center">
            {belgianCities.map((city, idx) => (
              <Link key={idx} href={`/${locale}/signup`}>
                <Badge variant="outline" className="px-4 py-2 hover:bg-muted border-border hover:border-primary/30 text-sm font-medium text-muted-foreground rounded-full cursor-pointer transition-colors flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-gray-400" aria-hidden="true" />
                  {city.name}
                </Badge>
              </Link>
            ))}
          </div>
        </div>
      </AnimatedSection>

      {/* Mobil Uygulama — Fade in */}
      <AnimatedSection as="section" className="px-6 py-16 bg-muted/30 border-t border-b border-border">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <h2 className="text-3xl font-extrabold text-foreground">{t('appTitle')}</h2>
          <p className="text-muted-foreground max-w-md mx-auto">{t('appDesc')}</p>
          
          <div className="flex gap-4 justify-center pt-2">
            <div className="flex items-center gap-2.5 bg-gray-900 text-white px-5 py-2.5 rounded-xl border border-gray-800 cursor-not-allowed opacity-80">
              <Laptop className="h-6 w-6 shrink-0" aria-hidden="true" />
              <div className="text-left">
                <p className="text-[10px] text-gray-400">{locale === 'tr' ? 'Çok Yakında' : locale === 'fr' ? 'Bientôt disponible' : 'Binnenkort'}</p>
                <p className="text-xs font-bold font-sans">App Store</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2.5 bg-gray-900 text-white px-5 py-2.5 rounded-xl border border-gray-800 cursor-not-allowed opacity-80">
              <Laptop className="h-6 w-6 shrink-0" aria-hidden="true" />
              <div className="text-left">
                <p className="text-[10px] text-gray-400">{locale === 'tr' ? 'Çok Yakında' : locale === 'fr' ? 'Bientôt disponible' : 'Binnenkort'}</p>
                <p className="text-xs font-bold font-sans">Google Play</p>
              </div>
            </div>
          </div>
        </div>
      </AnimatedSection>

      {/* Footer */}
      <footer className="px-6 py-16 bg-gray-950 text-gray-300 border-t border-gray-900">
        <div className="max-w-6xl mx-auto">
          {/* Newsletter Subscription Row */}
          <div className="border-b border-gray-900 pb-12 mb-12 grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
            <div className="lg:col-span-2 space-y-2 text-center lg:text-left">
              <h3 className="text-lg font-bold text-white tracking-tight">{t('footer.newsletterTitle')}</h3>
              <p className="text-sm text-gray-400">{t('footer.newsletterDesc')}</p>
            </div>
            <form className="flex gap-2 w-full max-w-md mx-auto lg:ml-auto">
              <label htmlFor="newsletter-email" className="sr-only">
                {t('footer.newsletterLabel')}
              </label>
              <input 
                type="email" 
                id="newsletter-email"
                placeholder={t('footer.newsletterPlaceholder')} 
                required
                className="flex-1 h-11 px-4 rounded-xl bg-gray-900 border border-gray-800 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent transition-colors"
              />
              <Button type="submit" className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold px-6 h-11 rounded-xl shadow-md shrink-0">
                {t('footer.newsletterBtn')}
              </Button>
            </form>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
            <div className="space-y-4 col-span-2 md:col-span-1">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-md bg-accent flex items-center justify-center">
                  <Wrench className="h-3.5 w-3.5 text-accent-foreground" aria-hidden="true" />
                </div>
                <span className="text-lg font-bold text-white">craftmatch<span className="text-accent">.be</span></span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {t('footer.footerDesc')}
              </p>
            </div>

            <div className="space-y-4">
              <h4 className="text-sm font-bold text-white tracking-wider uppercase">{t('footer.footerExplore')}</h4>
              <ul className="space-y-2.5 text-sm">
                <li><Link href={`/${locale}/signup`} className="hover:text-accent transition-colors">{t('footer.footerHowItWorks')}</Link></li>
                <li><Link href={`/${locale}/signup`} className="hover:text-accent transition-colors">{t('footer.footerFindService')}</Link></li>
                <li><Link href={`/${locale}/signup/professional`} className="hover:text-accent transition-colors">{t('footer.footerRegisterPro')}</Link></li>
              </ul>
            </div>

            <div className="space-y-4">
              <h4 className="text-sm font-bold text-white tracking-wider uppercase">{t('footer.footerSupport')}</h4>
              <ul className="space-y-2.5 text-sm">
                <li><Link href={`/${locale}`} className="hover:text-accent transition-colors flex items-center gap-1.5"><HelpCircle className="h-4 w-4 text-gray-500" aria-hidden="true" /> {t('footer.footerHelpCenter')}</Link></li>
                <li><Link href={`/${locale}`} className="hover:text-accent transition-colors flex items-center gap-1.5"><PhoneCall className="h-4 w-4 text-gray-500" aria-hidden="true" /> {t('footer.footerContact')}</Link></li>
                <li><Link href={`/${locale}`} className="hover:text-accent transition-colors flex items-center gap-1.5"><Info className="h-4 w-4 text-gray-500" aria-hidden="true" /> {t('footer.footerPrivacyTerms')}</Link></li>
              </ul>
            </div>

            <div className="space-y-4 col-span-2 md:col-span-1">
              <h4 className="text-sm font-bold text-white tracking-wider uppercase">{t('footer.footerPopCategories')}</h4>
              <div className="flex flex-wrap gap-1.5">
                <Badge className="bg-gray-900 border-gray-800 text-xs font-semibold px-2 py-0.5 rounded-sm hover:text-accent">{t('catElectrician')}</Badge>
                <Badge className="bg-gray-900 border-gray-800 text-xs font-semibold px-2 py-0.5 rounded-sm hover:text-accent">{t('catPainter')}</Badge>
                <Badge className="bg-gray-900 border-gray-800 text-xs font-semibold px-2 py-0.5 rounded-sm hover:text-accent">{t('catPlumber')}</Badge>
                <Badge className="bg-gray-900 border-gray-800 text-xs font-semibold px-2 py-0.5 rounded-sm hover:text-accent">{t('catRenovation')}</Badge>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto pt-8 border-t border-gray-900 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-gray-600">{t('footer.footerCopyright')}</p>
          <div className="text-xs text-gray-600">
            {t('footer.footerPowered')}
          </div>
        </div>
      </footer>
    </div>
  )
}
