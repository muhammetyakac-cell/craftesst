'use client'

import { use, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { updateProfessionalProfile } from '@/app/actions/profile'
import { uploadPortfolioImage, deletePortfolioImage } from '@/app/actions/portfolio'
import { AlertTriangle, CheckCircle, User, Briefcase, MapPin, Phone, Image as ImageIcon, Upload, Trash2 } from 'lucide-react'
import { compressImage } from '@/lib/image-compress'

export default function ProfessionalProfilePage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = use(params)
  const router = useRouter()
  const supabase = createClient()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [proId, setProId] = useState<string | null>(null)

  // Portfolio state
  const [portfolios, setPortfolios] = useState<any[]>([])
  const [uploadingImage, setUploadingImage] = useState(false)
  const [newPortfolioDesc, setNewPortfolioDesc] = useState('')
  const [newPortfolioBudget, setNewPortfolioBudget] = useState('')
  const [uploadError, setUploadError] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    display_name: '',
    bio: '',
    phone: '',
    city: '',
    postal_code: '',
  })

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push(`/${locale}/login`)
        return
      }

      const { data } = await supabase
        .from('professionals')
        .select('*, professional_portfolios(*)')
        .eq('user_id', user.id)
        .single()

      if (data) {
        setProId(data.id)
        setFormData({
          display_name: data.display_name || '',
          bio: data.bio || '',
          phone: data.phone || '',
          city: data.city || '',
          postal_code: data.postal_code || '',
        })
        
        // Portfolyoları tarihe göre sıralı al (yeni eklenenler en üstte)
        if (data.professional_portfolios) {
          const sorted = [...data.professional_portfolios].sort((a, b) => 
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          )
          setPortfolios(sorted)
        }
      }
      setLoading(false)
    }

    fetchProfile()
  }, [locale, router, supabase])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)
    setSuccess(false)

    const res = await updateProfessionalProfile(formData)
    
    if (res.error) {
      setError(res.error)
    } else {
      setSuccess(true)
    }
    setSaving(false)
  }

  const handlePortfolioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadingImage(true)
    setUploadError(null)

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Giriş yapmalısınız.")

      // 1. Resim sıkıştırma
      const compressedFile = await compressImage(file)
      const fileExt = compressedFile instanceof File ? compressedFile.name.split('.').pop() : 'jpg'
      const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`
      const filePath = `${user.id}/${fileName}`

      // 2. Supabase Storage'a yükleme
      const { error: uploadError } = await supabase.storage
        .from('professional-portfolios')
        .upload(filePath, compressedFile)

      if (uploadError) throw uploadError

      const { data: { publicUrl } } = supabase.storage
        .from('professional-portfolios')
        .getPublicUrl(filePath)

      // 3. Veritabanına kaydetme
      const budgetNum = newPortfolioBudget ? parseInt(newPortfolioBudget) : undefined
      await uploadPortfolioImage(publicUrl, newPortfolioDesc, budgetNum)

      // 4. State'i güncelleme (Yeni ekleneni en üste koy)
      const newItem = {
        id: Math.random().toString(), // Geçici ID, sayfayı yenileyince gerçeği gelecek
        image_url: publicUrl,
        description: newPortfolioDesc,
        budget_eur: budgetNum || null,
        created_at: new Date().toISOString()
      }
      setPortfolios(prev => [newItem, ...prev])
      
      // Temizlik
      setNewPortfolioDesc('')
      setNewPortfolioBudget('')
      // Sayfayı router.refresh() ile de güncelleyebiliriz
      router.refresh()
    } catch (err: any) {
      console.error(err)
      setUploadError(err.message || 'Resim yüklenirken bir hata oluştu.')
    } finally {
      setUploadingImage(false)
      // Inputu sıfırla
      if (e.target) e.target.value = ''
    }
  }

  const handleDeletePortfolio = async (id: string) => {
    if (!confirm('Bu resmi portfolyonuzdan silmek istediğinize emin misiniz?')) return

    try {
      await deletePortfolioImage(id)
      setPortfolios(prev => prev.filter(item => item.id !== id))
      router.refresh()
    } catch (err: any) {
      console.error(err)
      alert(err.message || 'Resim silinemedi.')
    }
  }

  if (loading) {
    return (
      <div className="p-8 flex justify-center">
        <div className="animate-pulse text-slate-400">Yükleniyor...</div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Profil & Portfolyo</h1>
          <p className="text-slate-500 mt-1">Müşterilere görünen profil bilgilerinizi güncelleyin.</p>
        </div>
        {proId && (
          <Link href={`/${locale}/profile/${proId}`}>
            <Button variant="outline" className="gap-2">
              <User className="h-4 w-4" /> Yorumları Gör (Herkese Açık Profil)
            </Button>
          </Link>
        )}
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-700 rounded-xl border border-red-100 flex items-center gap-3">
          <AlertTriangle className="h-5 w-5" /> {error}
        </div>
      )}

      {success && (
        <div className="p-4 bg-green-50 text-green-700 rounded-xl border border-green-100 flex items-center gap-3">
          <CheckCircle className="h-5 w-5" /> Profiliniz başarıyla güncellendi!
        </div>
      )}

      <Card className="border-0 shadow-lg shadow-slate-200/40">
        <CardHeader className="bg-slate-50 border-b border-slate-100 pb-4">
          <CardTitle className="text-lg flex items-center gap-2">
            <User className="h-5 w-5 text-blue-600" /> Genel Bilgiler
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="display_name" className="text-slate-700">Firma / Görünen İsim</Label>
                <div className="relative">
                  <Briefcase className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input 
                    id="display_name" 
                    name="display_name" 
                    value={formData.display_name} 
                    onChange={handleChange} 
                    className="pl-10" 
                    required 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-slate-700">Telefon Numarası</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input 
                    id="phone" 
                    name="phone" 
                    value={formData.phone} 
                    onChange={handleChange} 
                    className="pl-10" 
                  />
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="city" className="text-slate-700">Şehir</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input 
                    id="city" 
                    name="city" 
                    value={formData.city} 
                    onChange={handleChange} 
                    className="pl-10" 
                    required 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="postal_code" className="text-slate-700">Posta Kodu</Label>
                <Input 
                  id="postal_code" 
                  name="postal_code" 
                  value={formData.postal_code} 
                  onChange={handleChange} 
                  required 
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio" className="text-slate-700">Hakkımda / Biyografi</Label>
              <Textarea 
                id="bio" 
                name="bio" 
                value={formData.bio} 
                onChange={handleChange} 
                rows={5} 
                placeholder="Müşterilere kendinizi, tecrübelerinizi ve uzmanlık alanlarınızı anlatın..."
              />
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-100">
              <Button type="submit" disabled={saving} className="bg-blue-600 hover:bg-blue-700 text-white min-w-[120px]">
                {saving ? 'Kaydediliyor...' : 'Değişiklikleri Kaydet'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
      
      {/* Portfolyo Bölümü */}
      <Card className="border-0 shadow-lg shadow-slate-200/40">
        <CardHeader className="bg-slate-50 border-b border-slate-100 pb-4">
          <CardTitle className="text-lg flex items-center gap-2">
            <ImageIcon className="h-5 w-5 text-blue-600" /> Portfolyo ve Referanslar
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6 space-y-6">
          <p className="text-sm text-slate-500">
            Geçmiş işlerinize ait fotoğraf ve belgeleri ekleyerek müşterilerinize kalitenizi gösterin.
          </p>

          {/* Existing Items */}
          {portfolios.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {portfolios.map((item: any) => (
                <div key={item.id} className="relative group rounded-xl overflow-hidden border border-gray-200 bg-white">
                  <img src={item.image_url} alt="Portfolio" className="w-full h-40 object-cover" />
                  {item.budget_eur && (
                    <div className="absolute top-2 left-2 bg-blue-600/95 backdrop-blur-sm text-white px-2 py-0.5 rounded-lg text-[10px] font-bold shadow-sm">
                      €{item.budget_eur}
                    </div>
                  )}
                  {item.description && (
                    <div className="p-3 text-sm text-gray-700 border-t border-gray-100">
                      {item.description}
                    </div>
                  )}
                  <button
                    onClick={() => handleDeletePortfolio(item.id)}
                    className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                    title="Sil"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Upload Form */}
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-4 mt-6">
            <h4 className="text-sm font-semibold text-gray-800">Yeni Portfolyo Resmi Ekle</h4>
            
            {uploadError && (
              <div className="p-3 text-sm text-red-600 bg-red-50 rounded-lg border border-red-100">
                {uploadError}
              </div>
            )}

            <div className="space-y-3">
              <div>
                <Label htmlFor="portfolioDesc" className="text-xs">Kısa Açıklama (İsteğe bağlı)</Label>
                <Input
                  id="portfolioDesc"
                  value={newPortfolioDesc}
                  onChange={(e) => setNewPortfolioDesc(e.target.value)}
                  placeholder="Örn: Banyo fayans yenileme işi öncesi/sonrası"
                  className="mt-1"
                  disabled={uploadingImage}
                />
              </div>

              <div>
                <Label htmlFor="portfolioBudget" className="text-xs">Proje Bedeli / Bütçe (EUR, İsteğe bağlı)</Label>
                <Input
                  id="portfolioBudget"
                  type="number"
                  value={newPortfolioBudget}
                  onChange={(e) => setNewPortfolioBudget(e.target.value)}
                  placeholder="Örn: 450"
                  className="mt-1"
                  disabled={uploadingImage}
                />
              </div>

              <div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePortfolioUpload}
                  className="hidden"
                  id="portfolioFile"
                  disabled={uploadingImage}
                />
                <label
                  htmlFor="portfolioFile"
                  className={`flex items-center justify-center gap-2 w-full h-12 rounded-lg border-2 border-dashed border-gray-300 hover:border-blue-500 cursor-pointer text-sm font-medium text-gray-500 bg-white transition-colors ${uploadingImage ? 'opacity-50 pointer-events-none' : ''}`}
                >
                  {uploadingImage ? (
                    <div className="animate-spin h-4 w-4 border-2 border-blue-500 border-t-transparent rounded-full" />
                  ) : (
                    <>
                      <Upload className="h-4 w-4" /> Resim Seç ve Yükle
                    </>
                  )}
                </label>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
