'use client'

import { use, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Wrench, ArrowLeft, Upload, Trash2, CheckCircle2, User, Building2, Image as ImageIcon, Save } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { compressImage } from '@/lib/image-compress'
import { uploadSecureImage } from '@/app/actions/upload'
import { NotificationBell } from '@/components/notifications/NotificationBell'
import { useTranslation } from '@/components/providers/I18nProvider'

export default function SettingsPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { t } = useTranslation()
  const { locale } = use(params)
  const router = useRouter()
  const supabase = createClient()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  // Roles & Profiles
  const [userId, setUserId] = useState<string>('')
  const [role, setRole] = useState<'CUSTOMER' | 'PROFESSIONAL' | 'ADMIN' | null>(null)
  const [email, setEmail] = useState('')

  // Customer Form state
  const [fullName, setFullName] = useState('')

  // Professional Form state
  const [displayName, setDisplayName] = useState('')
  const [bio, setBio] = useState('')
  const [phone, setPhone] = useState('')
  const [city, setCity] = useState('')
  const [postalCode, setPostalCode] = useState('')
  const [kboNumber, setKboNumber] = useState('')
  const [btwNumber, setBtwNumber] = useState('')
  const [portfolioImages, setPortfolioImages] = useState<string[]>([])
  const [documents, setDocuments] = useState<any[]>([])
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    async function loadData() {
      setLoading(true)
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push(`/${locale}/login`)
        return
      }

      setUserId(user.id)
      setEmail(user.email || '')

      // Profiles
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      if (profile) {
        setRole(profile.role)
        setFullName(profile.full_name || '')

        if (profile.role === 'PROFESSIONAL') {
          // Fetch professional details
          const { data: pro } = await supabase
            .from('professionals')
            .select('*')
            .eq('user_id', user.id)
            .single()

          if (pro) {
            setDisplayName(pro.display_name || '')
            setBio(pro.bio || '')
            setPhone(pro.phone || '')
            setCity(pro.city || '')
            setPostalCode(pro.postal_code || '')
            setKboNumber(pro.kbo_number || '')
            setBtwNumber(pro.btw_number || '')
            setPortfolioImages(pro.portfolio_images || [])

            const { data: docs } = await supabase
              .from('professional_documents')
              .select('*')
              .eq('professional_id', pro.id)
              .order('created_at', { ascending: false })
            
            if (docs) {
              setDocuments(docs)
            }
          }
        }
      }
      setLoading(false)
    }
    loadData()
  }, [supabase, locale, router])



  const handleDocumentUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: string) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    setError(null)
    setSuccess(null)

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")

      const formData = new FormData()
      formData.append('file', file) // For documents we don't client-compress to preserve quality and PDF format
      formData.append('bucket', 'professional-verifications')

      const { path, error: uploadError } = await uploadSecureImage(formData)

      if (uploadError || !path) throw new Error(uploadError || "Upload failed")

      // Upload via server action or direct API
      // Wait, we need to call our server action or do it via direct RPC
      // For now we do it directly to the table
      const { data: pro } = await supabase.from('professionals').select('id').eq('user_id', user.id).single()
      if (pro) {
        await supabase.from('professional_documents').insert({
          professional_id: pro.id,
          document_type: type,
          file_url: path,
          status: 'PENDING'
        })
      }

      setSuccess("Belge başarıyla yüklendi. İncelenmek üzere sıraya alındı.")
      router.refresh()
    } catch (err: any) {
      setError("Belge yüklenirken hata: " + err.message)
    } finally {
      setUploading(false)
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)
    setSuccess(null)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    try {
      // 1. Update profiles table
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ full_name: fullName })
        .eq('id', user.id)

      if (profileError) throw profileError

      // 2. If professional, update professionals table
      if (role === 'PROFESSIONAL') {
        const { error: proError } = await supabase
          .from('professionals')
          .update({
            display_name: displayName,
            bio,
            phone,
            city,
            postal_code: postalCode,
            kbo_number: kboNumber || null,
            btw_number: btwNumber || null,
            portfolio_images: portfolioImages
          })
          .eq('user_id', user.id)

        if (proError) throw proError
      }

      setSuccess("Ayarlarınız başarıyla kaydedildi!")
      router.refresh()
    } catch (err: any) {
      setError("Kaydedilirken hata oluştu: " + err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50 min-h-screen">
        <div className="animate-pulse text-gray-500 font-medium">Ayarlar yükleniyor...</div>
      </div>
    )
  }

  return (
    <div className="flex-1 bg-gray-50 min-h-screen pb-12">
      {/* Navbar */}
      <header className="px-6 py-4 flex items-center justify-between border-b border-gray-100 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <Link href={`/${locale}`} className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center">
            <Wrench className="h-4 w-4 text-white" />
          </div>
          <span className="text-xl font-bold text-gray-900">craftmatch<span className="text-blue-600">.be</span></span>
        </Link>
        <div className="flex items-center gap-4">
          {userId && <NotificationBell userId={userId} />}
          <Link href={role === 'PROFESSIONAL' ? `/${locale}/feed` : role === 'ADMIN' ? `/${locale}/admin` : `/${locale}/jobs`}>
            <Button variant="outline" size="sm">Paneline Dön</Button>
          </Link>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-6 py-8">
        <button onClick={() => router.back()} className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 mb-6 bg-transparent border-0 cursor-pointer">
          <ArrowLeft className="mr-1.5 h-4 w-4" /> Geri dön
        </button>

        <Card className="shadow-xl border-0 bg-white">
          <CardHeader className="pb-2 border-b border-gray-50">
            <CardTitle className="text-xl font-bold flex items-center gap-2 text-gray-950">
              <span className="h-6 w-1 bg-blue-600 rounded-full" />
              Hesap Ayarlarınız
            </CardTitle>
            <CardDescription>Profilinizi ve platform ayarlarınızı buradan güncelleyebilirsiniz.</CardDescription>
          </CardHeader>
          
          <CardContent className="pt-6">
            <form onSubmit={handleSave} className="space-y-6">
              {error && (
                <div className="p-4 text-sm text-red-600 bg-red-50 rounded-xl border border-red-100">
                  {error}
                </div>
              )}
              {success && (
                <div className="p-4 text-sm text-green-700 bg-green-50 rounded-xl border border-green-100 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  {success}
                </div>
              )}

              {/* Ortak Profil Bilgileri */}
              <div className="space-y-4">
                <h3 className="font-bold text-gray-800 text-sm flex items-center gap-2 border-b pb-2">
                  <User className="h-4 w-4 text-blue-600" /> Kişisel Bilgiler
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-gray-500">E-posta (Değiştirilemez)</Label>
                    <Input id="email" value={email} disabled className="h-11 bg-gray-50 text-muted-foreground border-gray-200 cursor-not-allowed" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Ad Soyad *</Label>
                    <Input id="fullName" value={fullName} onChange={e => setFullName(e.target.value)} required className="h-11 border-gray-200" />
                  </div>
                </div>
              </div>

              {/* Usta Profil Bilgileri */}
              {role === 'PROFESSIONAL' && (
                <>
                  <div className="space-y-4 pt-4">
                    <h3 className="font-bold text-gray-800 text-sm flex items-center gap-2 border-b pb-2">
                      <Building2 className="h-4 w-4 text-blue-600" /> Usta Hizmet Profili
                    </h3>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="displayName">Görünecek Usta/Firma İsmi *</Label>
                        <Input id="displayName" value={displayName} onChange={e => setDisplayName(e.target.value)} required className="h-11" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="bio">Hakkınızda / Tanıtım Yazısı</Label>
                        <Textarea id="bio" value={bio} onChange={e => setBio(e.target.value)} rows={4} placeholder="Müşterilere deneyimlerinizi aktarın..." />
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-2 col-span-1">
                          <Label htmlFor="phone">Telefon *</Label>
                          <Input id="phone" value={phone} onChange={e => setPhone(e.target.value)} required className="h-11" />
                        </div>
                        <div className="space-y-2 col-span-1">
                          <Label htmlFor="city">Şehir *</Label>
                          <Input id="city" value={city} onChange={e => setCity(e.target.value)} required className="h-11" />
                        </div>
                        <div className="space-y-2 col-span-1">
                          <Label htmlFor="postal">Posta Kodu *</Label>
                          <Input id="postal" value={postalCode} onChange={e => setPostalCode(e.target.value)} required className="h-11" />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="kbo">KBO Numarası (Belçika Ticaret Kaydı)</Label>
                          <Input id="kbo" value={kboNumber} onChange={e => setKboNumber(e.target.value)} placeholder="0XXX.XXX.XXX" className="h-11" />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="btw">BTW/TVA Numarası (KDV)</Label>
                          <Input id="btw" value={btwNumber} onChange={e => setBtwNumber(e.target.value)} placeholder="BE 0XXX.XXX.XXX" className="h-11" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* PORTFOLYO DÜZENLEME ALANI (Yeni) */}
                  <div className="space-y-4 pt-4">
                    <h3 className="font-bold text-gray-800 text-sm flex items-center gap-2 border-b pb-2">
                      <ImageIcon className="h-4 w-4 text-blue-600" /> {t('settings.portfolioGallery')}
                    </h3>
                    <div className="bg-blue-50 border border-blue-100 rounded-xl p-6 text-center">
                      <ImageIcon className="h-8 w-8 text-blue-500 mx-auto mb-3" />
                      <h4 className="font-bold text-blue-900 mb-1">{t('settings.portfolioMovedTitle')}</h4>
                      <p className="text-sm text-blue-700 mb-4">{t('settings.portfolioMovedDesc')}</p>
                      <Link href={`/${locale}/settings/portfolio`}>
                        <Button type="button" className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm">
                          Portfolyo Galerisine Git
                        </Button>
                      </Link>
                    </div>
                  </div>

                  {/* BELGE DOĞRULAMA ALANI (Yeni) */}
                  <div className="space-y-4 pt-4">
                    <h3 className="font-bold text-gray-800 text-sm flex items-center gap-2 border-b pb-2">
                      <CheckCircle2 className="h-4 w-4 text-blue-600" /> {t('settings.verificationVault')}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {t('settings.verificationDesc')}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {['KBO', 'BTW', 'ID', 'INSURANCE'].map((type) => {
                        const existingDoc = documents.find(d => d.document_type === type);
                        return (
                          <Card key={type} className="border border-gray-200 shadow-sm bg-white">
                            <CardHeader className="p-4 pb-2">
                              <CardTitle className="text-sm font-bold flex items-center justify-between">
                                {type === 'ID' ? t('settings.docIdentity') : type === 'INSURANCE' ? t('settings.docInsurance') : t('settings.docOther')}
                                {existingDoc && (
                                  <Badge variant={existingDoc.status === 'APPROVED' ? 'default' : existingDoc.status === 'REJECTED' ? 'destructive' : 'secondary'} className={existingDoc.status === 'APPROVED' ? 'bg-green-500' : ''}>
                                    {existingDoc.status === 'PENDING' ? t('settings.statusPending') : existingDoc.status === 'APPROVED' ? t('settings.statusApproved') : t('settings.statusRejected')}
                                  </Badge>
                                )}
                              </CardTitle>
                            </CardHeader>
                            <CardContent className="p-4 pt-0">
                              {existingDoc ? (
                                <div className="text-sm text-gray-600">
                                  <p>{t('settings.docUploaded')}</p>
                                  {existingDoc.status === 'REJECTED' && existingDoc.rejection_reason && (
                                    <p className="text-red-500 mt-2 text-xs font-medium">Red Sebebi: {existingDoc.rejection_reason}</p>
                                  )}
                                  {(existingDoc.status === 'REJECTED' || existingDoc.status === 'PENDING') && (
                                    <div className="mt-3">
                                      <Label htmlFor={`doc-${type}`} className="cursor-pointer text-blue-600 text-xs font-semibold hover:underline">
                                        {t('settings.uploadNewDoc')}
                                      </Label>
                                      <Input id={`doc-${type}`} type="file" className="hidden" onChange={(e) => handleDocumentUpload(e, type)} disabled={uploading} accept="image/*,.pdf" />
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <div>
                                  <Label htmlFor={`doc-${type}`} className="cursor-pointer inline-flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-colors w-full justify-center">
                                    <Upload className="h-4 w-4" /> {uploading ? t('settings.uploading') : t('settings.chooseAndUpload')}
                                  </Label>
                                  <Input id={`doc-${type}`} type="file" className="hidden" onChange={(e) => handleDocumentUpload(e, type)} disabled={uploading} accept="image/*,.pdf" />
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        )
                      })}
                    </div>
                  </div>
                </>
              )}

              <Button
                type="submit"
                className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-600/25"
                disabled={saving}
              >
                {saving ? 'Kaydediliyor...' : (
                  <>
                    <Save className="h-4 w-4" /> Değişiklikleri Kaydet
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}