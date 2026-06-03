'use client'

import { use, useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Wrench, ArrowLeft, ArrowRight, Send, Upload, Trash2, MapPin, Clock, ShieldCheck, CheckCircle2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { compressImage } from '@/lib/image-compress'
import { getTranslator } from '@/lib/i18n'

function NewJobForm({ locale }: { locale: string }) {
  const router = useRouter()
  const supabase = createClient()
  const searchParams = useSearchParams()
  const t = getTranslator(locale)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [categories, setCategories] = useState<any[]>([])

  // Wizard state
  const [step, setStep] = useState(1)

  // Form state
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [categoryId, setCategoryId] = useState<number | null>(null)
  const [city, setCity] = useState('')
  const [postalCode, setPostalCode] = useState('')
  const [urgency, setUrgency] = useState('NORMAL')
  const [budget, setBudget] = useState('UNKNOWN')
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([])
  const [uploading, setUploading] = useState(false)

  // Extract query parameters
  const catParam = searchParams.get('category')
  const queryParam = searchParams.get('query')
  const cityParam = searchParams.get('city')
  const postalParam = searchParams.get('postal')

  // Pre-fill fields on mount or parameter changes
  useEffect(() => {
    if (queryParam) {
      setTitle(queryParam)
      // Automatically skip to details if title is pre-filled
      setStep(2)
    }
    if (cityParam) {
      setCity(cityParam)
    }
    if (postalParam) {
      setPostalCode(postalParam)
    }
  }, [queryParam, cityParam, postalParam])

  useEffect(() => {
    // Kategorileri çek
    async function fetchCategories() {
      const { data } = await supabase
        .from('service_categories')
        .select('*')
        .eq('is_active', true)
        .order('id')
      if (data) {
        setCategories(data)
        
        // Auto-select category based on category slug/id or query text
        if (catParam) {
          const matched = data.find(c => String(c.id) === catParam || c.slug === catParam)
          if (matched) {
            setCategoryId(matched.id)
            setStep(2) // Skip to details step if category pre-selected
          }
        } else if (queryParam) {
          const q = queryParam.toLowerCase()
          const matched = data.find(c => 
            c.slug.includes(q) || 
            c.name_en.toLowerCase().includes(q) || 
            (c.name_nl && c.name_nl.toLowerCase().includes(q)) || 
            (c.name_fr && c.name_fr.toLowerCase().includes(q))
          )
          if (matched) {
            setCategoryId(matched.id)
          }
        }
      }
    }
    fetchCategories()
  }, [supabase, catParam, queryParam])

  // File upload handler
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setUploading(true)
    setError(null)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setError(t('wizard.errorUploadAuth'))
      setUploading(false)
      return
    }

    try {
      const urls: string[] = []
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        const compressedFile = await compressImage(file)
        const fileExt = compressedFile instanceof File ? compressedFile.name.split('.').pop() : 'jpg'
        const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`
        const filePath = `${user.id}/${fileName}`

        const { error: uploadError } = await supabase.storage
          .from('job-photos')
          .upload(filePath, compressedFile)

        if (uploadError) {
          throw uploadError
        }

        const { data: { publicUrl } } = supabase.storage
          .from('job-photos')
          .getPublicUrl(filePath)

        urls.push(publicUrl)
      }

      setUploadedPhotos(prev => [...prev, ...urls])
    } catch (err: any) {
      setError(t('wizard.errorUploadFail') + err.message)
    } finally {
      setUploading(false)
    }
  }

  // Delete uploaded photo
  const handleDeletePhoto = (urlToDelete: string) => {
    setUploadedPhotos(prev => prev.filter(url => url !== urlToDelete))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!categoryId) {
      setError(t('wizard.errorSelectCategory'))
      return
    }
    setLoading(true)
    setError(null)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push(`/${locale}/login`)
      return
    }

    const { error: insertError } = await supabase
      .from('job_requests')
      .insert({
        user_id: user.id,
        category_id: categoryId,
        title,
        description,
        city,
        postal_code: postalCode,
        urgency,
        budget,
        photos: uploadedPhotos,
      })

    if (insertError) {
      setError(t('wizard.errorSubmitFail') + insertError.message)
      setLoading(false)
      return
    }

    router.push(`/${locale}/jobs`)
    router.refresh()
  }

  const urgencyOptions = [
    { value: 'NORMAL', label: t('wizard.urgencyOptions.NORMAL') },
    { value: 'URGENT', label: t('wizard.urgencyOptions.URGENT') },
    { value: 'EMERGENCY', label: t('wizard.urgencyOptions.EMERGENCY') },
  ]

  const budgetOptions = [
    { value: 'UNDER_100', label: t('wizard.budgetOptions.UNDER_100') },
    { value: 'EUR_100_300', label: t('wizard.budgetOptions.EUR_100_300') },
    { value: 'EUR_300_500', label: t('wizard.budgetOptions.EUR_300_500') },
    { value: 'EUR_500_1000', label: t('wizard.budgetOptions.EUR_500_1000') },
    { value: 'OVER_1000', label: t('wizard.budgetOptions.OVER_1000') },
    { value: 'UNKNOWN', label: t('wizard.budgetOptions.UNKNOWN') },
  ]

  const steps = [
    { number: 1, label: t('wizard.step1') },
    { number: 2, label: t('wizard.step2') },
    { number: 3, label: t('wizard.step3') },
    { number: 4, label: t('wizard.step4') }
  ]

  const activeCategory = categories.find(c => c.id === categoryId)

  return (
    <div className="flex-1 bg-gradient-to-b from-blue-50/50 to-white min-h-screen">
      {/* Navbar */}
      <header className="px-6 py-4 flex items-center justify-between border-b border-gray-100 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <Link href={`/${locale}`} className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center">
            <Wrench className="h-4 w-4 text-white" />
          </div>
          <span className="text-xl font-bold text-gray-900">craftmatch<span className="text-blue-600">.be</span></span>
        </Link>
      </header>

      <div className="max-w-2xl mx-auto px-6 py-8">
        <Link href={`/${locale}/jobs`} className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 mb-6">
          <ArrowLeft className="mr-1.5 h-4 w-4" /> {t('wizard.backToJobs')}
        </Link>

        {/* Premium Step Progress Indicator */}
        <div className="flex items-center justify-between mb-8 px-4">
          {steps.map((s, idx) => (
            <div key={s.number} className="flex items-center flex-1 last:flex-initial">
              <div className="flex flex-col items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                  step > s.number ? 'bg-green-500 text-white' :
                  step === s.number ? 'bg-blue-600 text-white ring-4 ring-blue-100' :
                  'bg-gray-100 text-gray-400'
                }`}>
                  {step > s.number ? <CheckCircle2 className="h-5 w-5" /> : s.number}
                </div>
                <span className={`text-xs mt-2 font-medium ${step === s.number ? 'text-blue-600 font-semibold' : 'text-gray-400'}`}>
                  {s.label}
                </span>
              </div>
              {idx < steps.length - 1 && (
                <div className={`h-1 flex-1 mx-4 rounded-full transition-all ${step > s.number + 0.5 ? 'bg-green-500' : 'bg-gray-100'}`} />
              )}
            </div>
          ))}
        </div>

        <Card className="shadow-2xl border-0 overflow-hidden bg-white/80 backdrop-blur-md">
          <CardHeader className="pb-2 border-b border-gray-50">
            <CardTitle className="text-xl font-bold flex items-center gap-2">
              <span className="h-6 w-1 bg-blue-600 rounded-full" />
              {step === 1 && t('wizard.title1')}
              {step === 2 && t('wizard.title2')}
              {step === 3 && t('wizard.title3')}
              {step === 4 && t('wizard.title4')}
            </CardTitle>
            <CardDescription>
              {step === 1 && t('wizard.desc1')}
              {step === 2 && t('wizard.desc2')}
              {step === 3 && t('wizard.desc3')}
              {step === 4 && t('wizard.desc4')}
            </CardDescription>
          </CardHeader>
          
          <CardContent className="pt-6">
            {error && (
              <div className="p-4 mb-5 text-sm text-red-600 bg-red-50 rounded-xl border border-red-100">
                {error}
              </div>
            )}

            {/* STEP 1: Kategori Seçimi */}
            {step === 1 && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setCategoryId(cat.id)
                        setStep(2)
                      }}
                      className={`p-4 rounded-2xl border-2 text-left text-sm font-semibold transition-all hover:scale-[1.01] flex flex-col justify-between h-28 ${
                        categoryId === cat.id
                          ? 'border-blue-500 bg-blue-50/65 text-blue-700 shadow-md'
                          : 'border-gray-100 hover:border-gray-200 bg-gray-50/30 text-gray-600 hover:bg-white'
                      }`}
                    >
                      <span className="p-2 rounded-xl bg-white shadow-xs w-fit text-blue-600">🛠️</span>
                      <span>
                        {locale === 'tr' ? (cat.name_tr || cat.name_en) :
                         locale === 'fr' ? (cat.name_fr || cat.name_en) :
                         locale === 'nl' ? (cat.name_nl || cat.name_en) :
                         cat.name_en}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 2: Detaylar & Fotoğraflar */}
            {step === 2 && (
              <div className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="title" className="text-sm font-bold text-gray-700">{t('wizard.jobTitleLabel')}</Label>
                  <Input 
                    id="title" 
                    placeholder={t('wizard.jobTitlePlaceholder')} 
                    value={title} 
                    onChange={e => setTitle(e.target.value)} 
                    required 
                    className="h-12 rounded-xl border-gray-200 focus:border-blue-500 focus:ring-blue-500" 
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="desc" className="text-sm font-bold text-gray-700">{t('wizard.jobDescLabel')}</Label>
                  <Textarea 
                    id="desc" 
                    placeholder={t('wizard.jobDescPlaceholder')} 
                    value={description} 
                    onChange={e => setDescription(e.target.value)} 
                    required 
                    rows={5} 
                    className="rounded-xl border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>

                {/* Fotoğraf Yükleme Alanı */}
                <div className="space-y-3 pt-2">
                  <Label className="text-sm font-bold text-gray-700 flex items-center gap-1">{t('wizard.photosLabel')}</Label>
                  <div className="grid grid-cols-4 gap-3">
                    {/* Thumbnail'lar */}
                    {uploadedPhotos.map((url, idx) => (
                      <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-gray-200 group bg-gray-50">
                        <img src={url} alt="iş resmi" className="object-cover w-full h-full" />
                        <button
                          type="button"
                          onClick={() => handleDeletePhoto(url)}
                          className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-xl"
                        >
                          <Trash2 className="h-5 w-5 text-white" />
                        </button>
                      </div>
                    ))}
                    
                    {/* Upload Dropzone */}
                    {uploadedPhotos.length < 8 && (
                      <label className={`aspect-square rounded-xl border-2 border-dashed border-gray-200 hover:border-blue-500 transition-colors flex flex-col items-center justify-center cursor-pointer bg-gray-50/50 hover:bg-blue-50/10 ${uploading ? 'pointer-events-none opacity-50' : ''}`}>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handlePhotoUpload}
                          className="hidden"
                          disabled={uploading}
                        />
                        {uploading ? (
                          <div className="animate-spin h-5 w-5 border-2 border-blue-500 border-t-transparent rounded-full" />
                        ) : (
                          <>
                            <Upload className="h-5 w-5 text-gray-400 mb-1" />
                            <span className="text-[10px] text-gray-400 font-semibold text-center px-2">{t('wizard.uploadPhoto')}</span>
                          </>
                        )}
                      </label>
                    )}
                  </div>
                  <p className="text-[11px] text-gray-400">{t('wizard.maxPhotosLimit')}</p>
                </div>

                <div className="flex gap-3 pt-4 border-t border-gray-50">
                  <Button variant="ghost" className="flex-1 h-11 rounded-xl" onClick={() => setStep(1)}>
                    {t('wizard.btnBack')}
                  </Button>
                  <Button 
                    className="flex-1 h-11 bg-blue-600 hover:bg-blue-700 text-white rounded-xl"
                    disabled={!title.trim() || !description.trim()}
                    onClick={() => setStep(3)}
                  >
                    {t('wizard.btnNext')} <ArrowRight className="ml-1.5 h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}

            {/* STEP 3: Konum ve Aciliyet */}
            {step === 3 && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="city" className="text-sm font-bold text-gray-700">{t('wizard.cityLabel')}</Label>
                    <Input id="city" placeholder={t('wizard.cityPlaceholder')} value={city} onChange={e => setCity(e.target.value)} required className="h-12 rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="postal" className="text-sm font-bold text-gray-700">{t('wizard.postalLabel')}</Label>
                    <Input id="postal" placeholder={t('wizard.postalPlaceholder')} value={postalCode} onChange={e => setPostalCode(e.target.value)} required className="h-12 rounded-xl" />
                  </div>
                </div>

                <div className="space-y-3">
                  <Label className="text-sm font-bold text-gray-700">{t('wizard.urgencyLabel')}</Label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    {urgencyOptions.map(opt => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setUrgency(opt.value)}
                        className={`flex-1 py-3 px-4 rounded-xl border-2 text-left text-sm font-medium transition-all ${
                          urgency === opt.value
                            ? 'border-blue-500 bg-blue-50/50 text-blue-700 font-semibold'
                            : 'border-gray-100 text-gray-500 hover:border-gray-200 bg-gray-50/30'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 pt-4 border-t border-gray-50">
                  <Button variant="ghost" className="flex-1 h-11 rounded-xl" onClick={() => setStep(2)}>
                    {t('wizard.btnBack')}
                  </Button>
                  <Button 
                    className="flex-1 h-11 bg-blue-600 hover:bg-blue-700 text-white rounded-xl"
                    disabled={!city.trim() || !postalCode.trim()}
                    onClick={() => setStep(4)}
                  >
                    {t('wizard.btnNext')} <ArrowRight className="ml-1.5 h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}

            {/* STEP 4: Bütçe ve Onay */}
            {step === 4 && (
              <div className="space-y-6">
                {/* Bütçe Seçimi */}
                <div className="space-y-3">
                  <Label className="text-sm font-bold text-gray-700">{t('wizard.budgetLabel')}</Label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {budgetOptions.map(opt => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setBudget(opt.value)}
                        className={`py-2.5 px-3 rounded-xl border-2 text-center text-xs font-semibold transition-all ${
                          budget === opt.value
                            ? 'border-blue-500 bg-blue-50/50 text-blue-700'
                            : 'border-gray-100 text-gray-500 hover:border-gray-200 bg-gray-50/30'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Özet Kartı */}
                <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100 space-y-4">
                  <h4 className="font-bold text-gray-800 text-sm border-b pb-2 flex items-center gap-1.5 text-blue-600">
                    <ShieldCheck className="h-4 w-4" /> {t('wizard.summaryTitle')}
                  </h4>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                    <div>
                      <span className="text-gray-400">{t('wizard.summaryCategory')}</span>
                      <p className="font-bold text-gray-800 mt-0.5">
                        {activeCategory ? 
                          (locale === 'tr' ? (activeCategory.name_tr || activeCategory.name_en) :
                           locale === 'fr' ? (activeCategory.name_fr || activeCategory.name_en) :
                           locale === 'nl' ? (activeCategory.name_nl || activeCategory.name_en) :
                           activeCategory.name_en) 
                          : t('wizard.summaryCategoryUnselected')}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-400">{t('wizard.summaryLocation')}</span>
                      <p className="font-bold text-gray-800 mt-0.5">{city} ({postalCode})</p>
                    </div>
                    <div>
                      <span className="text-gray-400">{t('wizard.summaryUrgency')}</span>
                      <p className="font-bold text-gray-800 mt-0.5">
                        {urgencyOptions.find(u => u.value === urgency)?.label || ''}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-400">{t('wizard.summaryBudget')}</span>
                      <p className="font-bold text-gray-800 mt-0.5">
                        {budgetOptions.find(b => b.value === budget)?.label || t('wizard.summaryBudgetUnselected')}
                      </p>
                    </div>
                  </div>
                  <div>
                    <span className="text-xs text-gray-400">{t('wizard.summaryJobTitle')}</span>
                    <p className="font-bold text-xs text-gray-800 mt-0.5">{title}</p>
                  </div>
                  {uploadedPhotos.length > 0 && (
                    <div>
                      <span className="text-xs text-gray-400">{t('wizard.summaryPhotos')}</span>
                      <div className="flex gap-1.5 mt-1.5 flex-wrap">
                        {uploadedPhotos.map((url, idx) => (
                          <div key={idx} className="h-10 w-10 rounded-lg overflow-hidden border border-gray-200">
                            <img src={url} alt="resim" className="object-cover w-full h-full" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <form onSubmit={handleSubmit}>
                  <div className="flex gap-3 pt-4 border-t border-gray-50">
                    <Button type="button" variant="ghost" className="flex-1 h-11 rounded-xl" onClick={() => setStep(3)}>
                      {t('wizard.btnBack')}
                    </Button>
                    <Button 
                      type="submit" 
                      className="flex-1 h-11 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold flex items-center justify-center gap-1.5 shadow-lg shadow-blue-600/25"
                      disabled={loading}
                    >
                      {loading ? t('wizard.btnSubmitting') : (
                        <>
                          <Send className="h-4 w-4" /> {t('wizard.btnSubmit')}
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function NewJobPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = use(params)
  return (
    <Suspense fallback={
      <div className="flex-1 flex items-center justify-center bg-gray-50 min-h-screen">
        <div className="animate-pulse text-gray-400">Yükleniyor...</div>
      </div>
    }>
      <NewJobForm locale={locale} />
    </Suspense>
  )
}