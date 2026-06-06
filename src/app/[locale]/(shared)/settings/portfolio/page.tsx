'use client'

import { use, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Upload, Trash2, CheckCircle2, ImageIcon } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useTranslation } from '@/components/providers/I18nProvider'
import { compressImage } from '@/lib/image-compress'
import Image from 'next/image'
import { uploadPortfolioImage, deletePortfolioImage } from '@/app/actions/portfolio'
import { uploadSecureImage } from '@/app/actions/upload'

interface PortfolioItem {
  id: string
  image_url: string
  description: string
}

export default function PortfolioDashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = use(params)
  const router = useRouter()
  const supabase = createClient()

  const { t } = useTranslation()

  const [loading, setLoading] = useState(true)
  const [items, setItems] = useState<PortfolioItem[]>([])
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  
  const [newDesc, setNewDesc] = useState('')
  const [newFile, setNewFile] = useState<File | null>(null)

  useEffect(() => {
    async function loadData() {
      setLoading(true)
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push(`/${locale}/login`)
        return
      }

      const { data: pro } = await supabase
        .from('professionals')
        .select('id')
        .eq('user_id', user.id)
        .single()

      if (pro) {
        const { data: portfolioItems } = await supabase
          .from('professional_portfolios')
          .select('*')
          .eq('professional_id', pro.id)
          .order('created_at', { ascending: false })

        if (portfolioItems) {
          setItems(portfolioItems.map(item => ({
            ...item,
            description: item.description || ''
          })) as any)
        }
      } else {
        setError(t('portfolioPage.onlyPro'))
      }
      
      setLoading(false)
    }
    loadData()
  }, [supabase, locale, router])

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newFile) return

    setUploading(true)
    setError(null)
    setSuccess(null)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    try {
      // Compress the image
      const compressedFile = await compressImage(newFile)
      // Server-side secure upload
      const formData = new FormData()
      formData.append('file', compressedFile as Blob)
      formData.append('bucket', 'portfolio-images')
      
      const { url, error: secureUploadError } = await uploadSecureImage(formData)
      if (secureUploadError || !url) {
        throw new Error(secureUploadError || 'Upload failed')
      }

      // Call server action to save to DB
      await uploadPortfolioImage(url, newDesc)

      setSuccess(t('portfolioPage.added'))
      setNewDesc('')
      setNewFile(null)
      
      // Refresh list locally
      const { data: pro } = await supabase
        .from('professionals')
        .select('id')
        .eq('user_id', user.id)
        .single()

      if (pro) {
        const { data: portfolioItems } = await supabase
          .from('professional_portfolios')
          .select('*')
          .eq('professional_id', pro.id)
          .order('created_at', { ascending: false })
        if (portfolioItems) setItems(portfolioItems.map(item => ({ ...item, description: item.description || '' })) as any)
      }
      
    } catch (err: any) {
      setError(t('portfolioPage.uploadError') + " " + err.message)
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm(t('portfolioPage.deleteConfirm'))) return
    try {
      await deletePortfolioImage(id)
      setItems(items.filter(item => item.id !== id))
      setSuccess(t('portfolioPage.deleted'))
    } catch (err: any) {
      setError(t('portfolioPage.deleteError') + " " + err.message)
    }
  }

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-screen">
        <div className="animate-pulse text-gray-500 font-medium">{t('portfolioPage.loading')}</div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <Link href={`/${locale}/settings`} className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 mb-6">
        <ArrowLeft className="mr-1.5 h-4 w-4" /> {t('portfolioPage.backToSettings')}
      </Link>

      <Card className="shadow-xl border-0 bg-white">
        <CardHeader className="pb-4 border-b border-gray-50">
          <CardTitle className="text-xl font-bold flex items-center gap-2 text-gray-950">
            <ImageIcon className="h-5 w-5 text-blue-600" />
            {t('portfolioPage.title')}
          </CardTitle>
          <CardDescription>{t('portfolioPage.desc')}</CardDescription>
        </CardHeader>
        
        <CardContent className="pt-6 space-y-8">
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

          <form onSubmit={handleUpload} className="bg-gray-50 p-6 rounded-xl border border-gray-100 space-y-4">
            <h3 className="font-bold text-sm text-gray-800 border-b pb-2">{t('portfolioPage.newImage')}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>{t('portfolioPage.descLabel')}</Label>
                <Textarea 
                  value={newDesc} 
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder={t('portfolioPage.descPlaceholder')} 
                  rows={3} 
                />
              </div>
              <div className="space-y-2">
                <Label>{t('portfolioPage.imageLabel')}</Label>
                <Input 
                  type="file" 
                  accept="image/*"
                  required
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setNewFile(e.target.files[0])
                    }
                  }}
                  className="h-auto py-2"
                />
                {newFile && <p className="text-xs text-gray-500 mt-1">{t('portfolioPage.selectedFile')} {newFile.name}</p>}
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <Button type="submit" disabled={uploading || !newFile} className="bg-blue-600 hover:bg-blue-700">
                {uploading ? t('portfolioPage.uploading') : t('portfolioPage.addToPortfolio')}
              </Button>
            </div>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {items.length === 0 ? (
              <div className="col-span-full py-12 text-center text-muted-foreground">
                <ImageIcon className="h-12 w-12 mx-auto mb-3 opacity-20" />
                <p>{t('portfolioPage.empty')}</p>
              </div>
            ) : (
              items.map(item => (
                <div key={item.id} className="group relative rounded-xl overflow-hidden border border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow">
                  <div className="relative aspect-video w-full bg-gray-100 overflow-hidden">
                    <Image src={item.image_url} alt={item.description || "Portfolio"} fill className="object-cover" sizes="(max-width: 768px) 100vw, 33vw" />
                  </div>
                  {item.description && (
                    <div className="p-3 text-sm text-gray-600 border-t border-gray-100">
                      {item.description}
                    </div>
                  )}
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="absolute top-2 right-2 p-2 bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                    title={t('portfolioPage.deleteTitle')}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>

        </CardContent>
      </Card>
    </div>
  )
}
