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
import { useTranslation } from '@/components/providers/I18nProvider'
import Image from 'next/image'
import { uploadSecureImage } from '@/app/actions/upload'

function NewJobForm({ locale }: { locale: string }) {
  const router = useRouter()
  const supabase = createClient()
  const searchParams = useSearchParams()
  const { t } = useTranslation()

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

  // Validation state
  const [touched, setTouched] = useState<Record<string, boolean>>({})

  // Local Storage Load
  useEffect(() => {
    if (queryParam || catParam) return // Skip loading if parametrized search
    const saved = localStorage.getItem('draft_job')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        if (parsed.title) setTitle(parsed.title)
        if (parsed.description) setDescription(parsed.description)
        if (parsed.categoryId) setCategoryId(parsed.categoryId)
        if (parsed.city) setCity(parsed.city)
        if (parsed.postalCode) setPostalCode(parsed.postalCode)
        if (parsed.urgency) setUrgency(parsed.urgency)
        if (parsed.budget) setBudget(parsed.budget)
        if (parsed.step) setStep(parsed.step)
      } catch (e) {}
    }
  }, [queryParam, catParam])

  // Local Storage Save
  useEffect(() => {
    const draft = { title, description, categoryId, city, postalCode, urgency, budget, step }
    localStorage.setItem('draft_job', JSON.stringify(draft))
  }, [title, description, categoryId, city, postalCode, urgency, budget, step])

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
        const formData = new FormData()
        formData.append('file', compressedFile as Blob)
        formData.append('bucket', 'job-photos')
        
        const { url, error: uploadError } = await uploadSecureImage(formData)

        if (uploadError || !url) {
          throw new Error(uploadError || 'Upload failed')
        }

        urls.push(url)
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
        urgency: urgency as "NORMAL" | "URGENT" | "EMERGENCY",
        budget: budget as "UNKNOWN" | "UNDER_100" | "EUR_100_300" | "EUR_300_500" | "EUR_500_1000" | "OVER_1000",
        photos: uploadedPhotos,
      })

    if (insertError) {
      setError(t('wizard.errorSubmitFail') + insertError.message)
      setLoading(false)
      return
    }

    localStorage.removeItem('draft_job') // Clear draft on success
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
    <div className="flex-1 bg-background min-h-screen">
      {/* Navbar */}
      <header className="px-6 py-4 flex items-center justify-between border-b border-border bg-background/80 backdrop-blur-md sticky top-0 z-50">
        <Link href={`/${locale}`} className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center">
            <Wrench className="h-4 w-4 text-white" />
          </div>
          <span className="text-xl font-bold text-foreground">craftmatch<span className="text-blue-600">.be</span></span>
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
                  'bg-gray-100 text-muted-foreground'
                }`}>
                  {step > s.number ? <CheckCircle2 className="h-5 w-5" /> : s.number}
                </div>
                <span className={`text-xs mt-2 font-medium ${step === s.number ? 'text-blue-600 font-semibold' : 'text-muted-foreground'}`}>
                  {step === s.number ? `Adım ${s.number}/4: ${s.label}` : s.label}
                </span>
              </div>
              {idx < steps.length - 1 && (
                <div className={`h-1 flex-1 mx-4 rounded-full transition-all ${step > s.number + 0.5 ? 'bg-green-500' : 'bg-gray-100'}`} />
              )}
            </div>
          ))}
        </div>

        <Card className="shadow-2xl border-border overflow-hidden bg-card backdrop-blur-md">
          <CardHeader className="pb-2 border-b border-border">
            <CardTitle className="text-xl font-bold flex items-center gap-2 text-foreground">
              <span className="h-6 w-1 bg-blue-600 rounded-full" />
              {step === 1 && t('wizard.title1')}
              {step === 2 && t('wizard.title2')}
              {step === 3 && t('wizard.title3')}
              {step === 4 && t('wizard.title4')}
            </CardTitle>
            <CardDescription className="text-gray-500 dark:text-gray-500 font-medium">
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
                          ? 'border-primary bg-primary/10 text-primary shadow-md'
                          : 'border-border hover:border-primary/50 bg-muted/30 text-muted-foreground hover:bg-muted/50'
                      }`}
                    >
                      <span className="p-2 rounded-xl bg-background shadow-xs w-fit text-primary">🛠️</span>
                      <span>
                        {(cat as any)[`name_${locale}`] || cat.name_en}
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
                  <Label htmlFor="title" className="text-sm font-bold text-foreground">{t('wizard.jobTitleLabel')}</Label>
                  <Input 
                    id="title" 
                    placeholder={t('wizard.jobTitlePlaceholder')} 
                    value={title} 
                    onChange={e => setTitle(e.target.value)} 
                    onBlur={() => setTouched(prev => ({ ...prev, title: true }))}
                    required 
                    className={`h-12 rounded-xl border-gray-200 focus:border-blue-500 focus:ring-blue-500 ${touched.title && !title.trim() ? 'border-red-500 ring-red-500/20 focus:border-red-500' : ''}`} 
                  />
                  {touched.title && !title.trim() && <p className="text-xs text-red-500 mt-1">Bu alan zorunludur.</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="desc" className="text-sm font-bold text-foreground">{t('wizard.jobDescLabel')}</Label>
                  <Textarea 
                    id="desc" 
                    placeholder={t('wizard.jobDescPlaceholder')} 
                    value={description} 
                    onChange={e => setDescription(e.target.value)} 
                    onBlur={() => setTouched(prev => ({ ...prev, desc: true }))}
                    required 
                    rows={5} 
                    className={`rounded-xl border-gray-200 focus:border-blue-500 focus:ring-blue-500 ${touched.desc && !description.trim() ? 'border-red-500 ring-red-500/20 focus:border-red-500' : ''}`}
                  />
                  {touched.desc && !description.trim() && <p className="text-xs text-red-500 mt-1">Bu alan zorunludur.</p>}
                </div>

                {/* Fotoğraf Yükleme Alanı */}
                <div className="space-y-3 pt-2">
                  <Label className="text-sm font-bold text-foreground flex items-center gap-1">{t('wizard.photosLabel')}</Label>
                  <div className="grid grid-cols-4 gap-3">
                    {/* Thumbnail'lar */}
                    {uploadedPhotos.map((url, idx) => (
                      <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-gray-200 group bg-gray-50">
                        <Image src={url} alt="iş resmi" fill className="object-cover" sizes="(max-width: 768px) 50vw, 25vw" />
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
                            <Upload className="h-5 w-5 text-muted-foreground mb-1" />
                            <span className="text-[10px] text-muted-foreground font-semibold text-center px-2">{t('wizard.uploadPhoto')}</span>
                          </>
                        )}
                      </label>
                    )}
                  </div>
                  <p className="text-[11px] text-muted-foreground">{t('wizard.maxPhotosLimit')}</p>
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
                    <Label htmlFor="city" className="text-sm font-bold text-foreground">{t('wizard.cityLabel')}</Label>
                    <Input id="city" placeholder={t('wizard.cityPlaceholder')} value={city} onChange={e => setCity(e.target.value)} onBlur={() => setTouched(prev => ({ ...prev, city: true }))} required className={`h-12 rounded-xl border-gray-200 ${touched.city && !city.trim() ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''}`} />
                    {touched.city && !city.trim() && <p className="text-xs text-red-500 mt-1">Bu alan zorunludur.</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="postal" className="text-sm font-bold text-foreground">{t('wizard.postalLabel')}</Label>
                    <Input id="postal" placeholder={t('wizard.postalPlaceholder')} value={postalCode} onChange={e => setPostalCode(e.target.value)} onBlur={() => setTouched(prev => ({ ...prev, postal: true }))} required className={`h-12 rounded-xl border-gray-200 ${touched.postal && !postalCode.trim() ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''}`} />
                    {touched.postal && !postalCode.trim() && <p className="text-xs text-red-500 mt-1">Bu alan zorunludur.</p>}
                  </div>
                </div>

                <div className="space-y-3">
                  <Label className="text-sm font-bold text-foreground">{t('wizard.urgencyLabel')}</Label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    {urgencyOptions.map(opt => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setUrgency(opt.value)}
                        className={`flex-1 py-3 px-4 rounded-xl border-2 text-left text-sm font-medium transition-all ${
                          urgency === opt.value
                            ? 'border-primary bg-primary/10 text-primary font-semibold'
                            : 'border-border text-muted-foreground hover:border-primary/50 bg-muted/30'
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
                
                {/* Form Özeti */}
                <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 mb-6 space-y-3 text-sm">
                  <div className="flex justify-between items-center border-b border-blue-100/50 pb-2">
                    <span className="text-gray-500">Kategori:</span>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-foreground">{activeCategory ? (activeCategory as any)[`name_${locale}`] || activeCategory.name_en : '-'}</span>
                      <button onClick={() => setStep(1)} className="text-blue-600 text-xs hover:underline bg-white px-2 py-0.5 rounded-md border border-blue-100 shadow-sm">Düzenle</button>
                    </div>
                  </div>
                  <div className="flex justify-between items-center border-b border-blue-100/50 pb-2">
                    <span className="text-gray-500">İş Detayı:</span>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-foreground truncate max-w-[150px]" title={title}>{title}</span>
                      <button onClick={() => setStep(2)} className="text-blue-600 text-xs hover:underline bg-white px-2 py-0.5 rounded-md border border-blue-100 shadow-sm">Düzenle</button>
                    </div>
                  </div>
                  <div className="flex justify-between items-center pb-1">
                    <span className="text-gray-500">Konum & Aciliyet:</span>
                    <div className="flex items-center gap-2 text-right">
                      <span className="font-semibold text-foreground leading-tight block max-w-[150px]">{city} {postalCode}<br/><span className="text-xs text-gray-500 font-normal">{urgencyOptions.find(u => u.value === urgency)?.label}</span></span>
                      <button onClick={() => setStep(3)} className="text-blue-600 text-xs hover:underline bg-white px-2 py-0.5 rounded-md border border-blue-100 shadow-sm ml-1 shrink-0">Düzenle</button>
                    </div>
                  </div>
                </div>

                {/* Bütçe Seçimi */}
                <div className="space-y-3">
                  <Label className="text-sm font-bold text-foreground">{t('wizard.budgetLabel')}</Label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {budgetOptions.map(opt => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setBudget(opt.value)}
                        className={`py-2.5 px-3 rounded-xl border-2 text-center text-xs font-semibold transition-all ${
                          budget === opt.value
                            ? 'border-primary bg-primary/10 text-primary'
                            : 'border-border text-muted-foreground hover:border-primary/50 bg-muted/30'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Özet Kartı */}
                <div className="bg-muted/30 rounded-2xl p-5 border border-border space-y-4">
                  <h4 className="font-bold text-foreground text-sm border-b pb-2 flex items-center gap-1.5 text-blue-600">
                    <ShieldCheck className="h-4 w-4" /> {t('wizard.summaryTitle')}
                  </h4>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                    <div>
                      <span className="text-muted-foreground">{t('wizard.summaryCategory')}</span>
                      <p className="font-bold text-foreground mt-0.5">
                        {activeCategory ? 
                          ((activeCategory as any)[`name_${locale}`] || activeCategory.name_en)
                          : t('wizard.summaryCategoryUnselected')}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">{t('wizard.summaryLocation')}</span>
                      <p className="font-bold text-foreground mt-0.5">{city} ({postalCode})</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">{t('wizard.summaryUrgency')}</span>
                      <p className="font-bold text-foreground mt-0.5">
                        {urgencyOptions.find(u => u.value === urgency)?.label || ''}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">{t('wizard.summaryBudget')}</span>
                      <p className="font-bold text-foreground mt-0.5">
                        {budgetOptions.find(b => b.value === budget)?.label || t('wizard.summaryBudgetUnselected')}
                      </p>
                    </div>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground">{t('wizard.summaryJobTitle')}</span>
                    <p className="font-bold text-xs text-foreground mt-0.5">{title}</p>
                  </div>
                  {uploadedPhotos.length > 0 && (
                    <div>
                      <span className="text-xs text-muted-foreground">{t('wizard.summaryPhotos')}</span>
                      <div className="flex gap-1.5 mt-1.5 flex-wrap">
                        {uploadedPhotos.map((url, idx) => (
                          <div key={idx} className="h-10 w-10 relative rounded-lg overflow-hidden border border-gray-200">
                            <Image src={url} alt="resim" fill className="object-cover" sizes="40px" />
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
        <div className="animate-pulse text-muted-foreground">Yükleniyor...</div>
      </div>
    }>
      <NewJobForm locale={locale} />
    </Suspense>
  )
}