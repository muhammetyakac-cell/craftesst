'use client'

import { use, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { updateCustomerProfile } from '@/app/actions/profile'
import { AlertTriangle, CheckCircle, User, Mail, Phone } from 'lucide-react'
import { useTranslation } from '@/components/providers/I18nProvider'

export default function CustomerProfilePage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = use(params)
  const { t } = useTranslation()
  const router = useRouter()
  const supabase = createClient()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
  })

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push(`/${locale}/login`)
        return
      }

      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      if (data) {
        setFormData({
          full_name: data.full_name || '',
          email: data.email || '',
          phone: data.phone || '',
        })
      }
      setLoading(false)
    }

    fetchProfile()
  }, [locale, router, supabase])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)
    setSuccess(false)

    const res = await updateCustomerProfile({ full_name: formData.full_name, phone: formData.phone })
    
    if (res.error) {
      setError(res.error)
    } else {
      setSuccess(true)
    }
    setSaving(false)
  }

  if (loading) {
    return (
      <div className="p-8 flex justify-center">
        <div className="animate-pulse text-muted-foreground">{t('profile.loading')}</div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">{t('profile.title')}</h1>
        <p className="text-slate-500 dark:text-muted-foreground mt-1">{t('profile.desc')}</p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-xl border border-red-100 dark:border-red-900/50 flex items-center gap-3">
          <AlertTriangle className="h-5 w-5" /> {error}
        </div>
      )}

      {success && (
        <div className="p-4 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-xl border border-green-100 dark:border-green-900/50 flex items-center gap-3">
          <CheckCircle className="h-5 w-5" /> {t('profile.success')}
        </div>
      )}

      <Card className="border-0 shadow-lg shadow-slate-200/40 dark:shadow-none dark:bg-slate-900">
        <CardHeader className="bg-slate-50 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800 pb-4">
          <CardTitle className="text-lg flex items-center gap-2 text-slate-900 dark:text-white">
            <User className="h-5 w-5 text-blue-600" /> {t('profile.accountInfo')}
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="full_name" className="text-slate-700 dark:text-slate-300">{t('profile.fullName')}</Label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input 
                  id="full_name" 
                  name="full_name" 
                  value={formData.full_name} 
                  onChange={handleChange} 
                  className="pl-10" 
                  required 
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="text-slate-700 dark:text-slate-300">{t('profile.phone')}</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input 
                  id="phone" 
                  name="phone" 
                  type="tel"
                  placeholder="+32 412 34 56 78"
                  value={formData.phone} 
                  onChange={handleChange} 
                  className="pl-10" 
                  required
                />
              </div>
              <p className="text-xs text-slate-500 mt-1">{t('profile.phoneHint')}</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-slate-700 dark:text-slate-300">{t('profile.email')}</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input 
                  id="email" 
                  name="email" 
                  value={formData.email} 
                  className="pl-10 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-300" 
                  disabled
                  readOnly
                />
              </div>
              <p className="text-xs text-slate-500 mt-1">{t('profile.emailHint')}</p>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
              <Button type="submit" disabled={saving} className="bg-blue-600 hover:bg-blue-700 text-white min-w-[120px]">
                {saving ? t('profile.saving') : t('profile.save')}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
