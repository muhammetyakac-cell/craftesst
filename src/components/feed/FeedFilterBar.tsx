'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { useCallback } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select'
import { Search, X } from 'lucide-react'
import { useTranslation } from '@/components/providers/I18nProvider'

import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { Badge } from "@/components/ui/badge"

interface Category {
  id: number
  name: string
  slug: string
}

interface FeedFilterBarProps {
  categories: Category[]
  locale: string
  defaultCity?: string
  activeCategoryId?: string
  activeCity?: string
  activeUrgency?: string
  activeSort?: string
}

export function FeedFilterBar({
  categories,
  locale,
  defaultCity,
  activeCategoryId,
  activeCity,
  activeUrgency,
  activeSort,
}: FeedFilterBarProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { t } = useTranslation()

  const buildUrl = useCallback(
    (updates: Record<string, string | undefined | null>) => {
      const params = new URLSearchParams(searchParams.toString())
      for (const [key, value] of Object.entries(updates)) {
        if (value && value !== '') {
          params.set(key, value)
        } else {
          params.delete(key)
        }
      }
      const qs = params.toString()
      router.push(qs ? `${pathname}?${qs}` : pathname)
    },
    [router, pathname, searchParams]
  )

  const hasActiveFilters = activeCategoryId || activeCity || activeUrgency
  
  // Calculate total active filters for badge
  let activeFilterCount = 0
  if (activeCategoryId) activeFilterCount++
  if (activeCity) activeFilterCount++
  if (activeUrgency) activeFilterCount++

  const clearFilters = () => {
    router.push(pathname)
  }

  const urgencyOptions = [
    { value: '', label: t('common.all') },
    { value: 'NORMAL', label: t('common.normal') },
    { value: 'URGENT', label: t('common.urgent') },
    { value: 'EMERGENCY', label: t('common.emergency') },
  ]

  const sortOptions = [
    { value: 'newest', label: t('common.newest') },
    { value: 'oldest', label: t('common.oldest') },
  ]

  return (
    <div className="mb-6">
      {/* Masaüstü Filtreler */}
      <div className="hidden md:block space-y-4">
        {/* Üst satır: kategori chip'leri + sort */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => buildUrl({ category: undefined })}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
              !activeCategoryId
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {t('common.all')}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => buildUrl({ category: String(cat.id) })}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                activeCategoryId === String(cat.id)
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {cat.name}
            </button>
          ))}
          <div className="ml-auto">
            <Select
              value={activeSort || 'newest'}
              onValueChange={(value) => buildUrl({ sort: value === 'newest' || !value ? undefined : value })}
            >
              <SelectTrigger size="sm" className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {sortOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Alt satır: şehir + aciliyet + temizle */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            <Input
              key={activeCity || ''}
              placeholder={t('common.searchCity')}
              defaultValue={activeCity || ''}
              onBlur={(e) => buildUrl({ city: e.target.value || undefined })}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  buildUrl({ city: (e.target as HTMLInputElement).value || undefined })
                }
              }}
              className="pl-9 h-9 text-sm rounded-lg"
            />
          </div>

          {urgencyOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => buildUrl({ urgency: opt.value || undefined })}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                activeUrgency === opt.value && opt.value
                  ? 'bg-orange-500 text-white'
                  : activeUrgency === opt.value && !opt.value
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {opt.label}
            </button>
          ))}

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="px-3 py-1.5 rounded-full text-sm font-medium bg-red-50 text-red-600 hover:bg-red-100 transition-colors flex items-center gap-1"
            >
              <X className="h-3.5 w-3.5" />
              {t('common.clear')}
            </button>
          )}
        </div>
      </div>

      {/* Mobil Drawer Filtre */}
      <div className="md:hidden">
        <Drawer>
          <DrawerTrigger asChild>
            <Button variant="outline" aria-label="Filtrele" className="w-full h-12 flex items-center justify-between px-4 rounded-xl shadow-sm bg-white border-gray-200">
              <div className="flex items-center gap-2">
                <Search className="h-4.5 w-4.5 text-blue-600" aria-hidden="true" />
                <span className="font-semibold text-gray-700">Filtrele & Ara</span>
              </div>
              {activeFilterCount > 0 && (
                <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-200">{activeFilterCount} Seçili</Badge>
              )}
            </Button>
          </DrawerTrigger>
          <DrawerContent className="bg-white">
            <div className="mx-auto w-full max-w-sm p-4 space-y-6 max-h-[80vh] overflow-y-auto">
              
              {/* Şehir Arama */}
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">{t('common.searchCity')}</label>
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground h-4.5 w-4.5" />
                  <Input
                    type="text"
                    placeholder={t('common.searchCity')}
                    defaultValue={activeCity || ''}
                    onBlur={(e) => buildUrl({ city: e.target.value || undefined })}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        buildUrl({ city: (e.target as HTMLInputElement).value || undefined })
                      }
                    }}
                    className="pl-10 h-12 rounded-xl"
                  />
                </div>
              </div>

              {/* Kategori Seçimi */}
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">Kategori</label>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => buildUrl({ category: undefined })}
                    className={`px-3 py-2 rounded-lg text-xs font-bold transition-all border ${
                      !activeCategoryId
                        ? 'bg-blue-50 border-blue-200 text-blue-700'
                        : 'bg-gray-50 border-gray-200 text-gray-600'
                    }`}
                  >
                    {t('common.all')}
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={`mob-${cat.id}`}
                      onClick={() => buildUrl({ category: String(cat.id) })}
                      className={`px-3 py-2 rounded-lg text-xs font-bold transition-all border ${
                        activeCategoryId === String(cat.id)
                          ? 'bg-blue-50 border-blue-200 text-blue-700'
                          : 'bg-gray-50 border-gray-200 text-gray-600'
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>
              
              {/* Aciliyet Seçimi */}
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">Aciliyet Durumu</label>
                <div className="grid grid-cols-2 gap-2">
                  {urgencyOptions.map((opt) => (
                    <button
                      key={`mob-urg-${opt.value}`}
                      onClick={() => buildUrl({ urgency: opt.value || undefined })}
                      className={`px-3 py-2 rounded-lg text-xs font-bold transition-all border ${
                        activeUrgency === opt.value
                          ? 'bg-orange-50 border-orange-200 text-orange-700'
                          : 'bg-gray-50 border-gray-200 text-gray-600'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sıralama */}
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">Sıralama</label>
                <Select
                  value={activeSort || 'newest'}
                  onValueChange={(value) => buildUrl({ sort: value === 'newest' || !value ? undefined : value })}
                >
                  <SelectTrigger className="w-full h-11 rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {sortOptions.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <DrawerFooter className="px-0 pb-0 pt-2 flex flex-row gap-2">
                {hasActiveFilters && (
                  <Button variant="outline" className="flex-1 h-12 rounded-xl text-red-600 border-red-200 bg-red-50" onClick={clearFilters}>
                    {t('common.clear')}
                  </Button>
                )}
                <DrawerClose asChild>
                  <Button className="flex-[2] bg-blue-600 hover:bg-blue-700 text-white h-12 rounded-xl">
                    Uygula
                  </Button>
                </DrawerClose>
              </DrawerFooter>
            </div>
          </DrawerContent>
        </Drawer>
      </div>
    </div>
  )
}
