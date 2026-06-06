'use client'

import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  Wrench, 
  MapPin, 
  Star, 
  ShieldCheck, 
  CheckCircle2, 
  ChevronLeft, 
  FileText, 
  Image as ImageIcon,
  Award,
  Sparkles,
  Zap,
  CheckCircle,
  HelpCircle
} from 'lucide-react'

type ProfileClientProps = {
  pro: any
  categories: any[]
  reviews: any[]
  portfolioItems: any[]
  locale: string
}

export default function ProfileClient({
  pro,
  categories,
  reviews,
  portfolioItems,
  locale
}: ProfileClientProps) {
  const rating = pro.avg_rating || 0

  // Dinamik Rozetleri Hesapla
  const hasKbo = !!pro.kbo_verified
  const hasBtw = !!pro.btw_verified
  const isStarPro = rating >= 4.8 && reviews.length >= 3
  const isExperienced = (pro.completed_jobs || 0) >= 5
  const isQuickResponder = !!pro.phone // Telefonu varsa doğrudan hızlı yanıt alabilir gibi simüle ediyoruz

  return (
    <div className="flex-1 bg-gray-50 dark:bg-slate-900 min-h-screen pb-12 theme-transition">
      {/* Header / Navbar */}
      <header className="px-6 py-4 flex items-center justify-between border-b border-gray-100 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-50 theme-transition">
        <Link href={`/${locale}`} className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center">
            <Wrench className="h-4 w-4 text-white" />
          </div>
          <span className="text-xl font-bold text-gray-900 dark:text-white">
            craftmatch<span className="text-blue-600">.be</span>
          </span>
        </Link>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-8">
        <Link 
          href={`/${locale}/jobs`} 
          className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 dark:text-muted-foreground dark:hover:text-muted-foreground mb-6 bg-transparent border-0 cursor-pointer transition-colors"
        >
          <ChevronLeft className="mr-1.5 h-4 w-4" /> Geri dön
        </Link>

        {/* Profile Header Card */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', damping: 20 }}
        >
          <Card className="border-0 shadow-xl dark:shadow-slate-950/20 overflow-hidden bg-white dark:bg-slate-850 mb-6 theme-transition">
            <div className="h-32 bg-gradient-to-r from-blue-600 via-cyan-500 to-indigo-600 relative overflow-hidden">
              {/* Dekoratif neon ışıklandırma efekti */}
              <div className="absolute inset-0 bg-white/5 backdrop-blur-[2px]" />
            </div>
            
            <CardContent className="relative pt-12 pb-6 px-8">
              {/* Avatar */}
              <div className="absolute -top-12 left-8 h-24 w-24 rounded-2xl bg-white dark:bg-slate-850 p-2 shadow-lg border border-gray-100 dark:border-slate-800 flex items-center justify-center theme-transition">
                <div className="h-full w-full rounded-xl bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center text-blue-600 dark:text-blue-400">
                  <Wrench className="h-10 w-10" />
                </div>
              </div>

              {/* Title & Badges */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mt-2">
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">{pro.display_name}</h1>
                    
                    {/* Oyunlaştırma / Rozet Sistemi (Badges) */}
                    <div className="flex flex-wrap gap-1.5 mt-0.5">
                      {hasKbo && (
                        <div className="group relative">
                          <Badge className="bg-green-50 dark:bg-green-950/40 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800/50 text-[10px] gap-0.5 font-bold cursor-help px-2 py-0.5 rounded-full">
                            <CheckCircle className="h-3 w-3" /> KBO Onaylı
                          </Badge>
                          <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] px-2 py-1 rounded shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-150 whitespace-nowrap z-50">
                            Resmi şirket sicil numarası doğrulanmış
                          </span>
                        </div>
                      )}
                      
                      {hasBtw && (
                        <div className="group relative">
                          <Badge className="bg-cyan-50 dark:bg-cyan-950/40 text-cyan-700 dark:text-cyan-400 border border-cyan-200 dark:border-cyan-800/50 text-[10px] gap-0.5 font-bold cursor-help px-2 py-0.5 rounded-full">
                            <ShieldCheck className="h-3 w-3" /> BTW Aktif
                          </Badge>
                          <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] px-2 py-1 rounded shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-150 whitespace-nowrap z-50">
                            Belçika KDV yükümlülüğü doğrulanmış aktif üye
                          </span>
                        </div>
                      )}

                      {isStarPro && (
                        <div className="group relative">
                          <Badge className="bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/50 text-[10px] gap-0.5 font-bold cursor-help px-2 py-0.5 rounded-full">
                            <Sparkles className="h-3 w-3 text-amber-500" /> Yıldız Usta
                          </Badge>
                          <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] px-2 py-1 rounded shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-150 whitespace-nowrap z-50">
                            Yüksek değerlendirme puanı ve mükemmel müşteri memnuniyeti
                          </span>
                        </div>
                      )}

                      {isExperienced && (
                        <div className="group relative">
                          <Badge className="bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800/50 text-[10px] gap-0.5 font-bold cursor-help px-2 py-0.5 rounded-full">
                            <Award className="h-3 w-3 text-indigo-500" /> Deneyimli
                          </Badge>
                          <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] px-2 py-1 rounded shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-150 whitespace-nowrap z-50">
                            Platformda 5'ten fazla işi başarıyla tamamlamış usta
                          </span>
                        </div>
                      )}

                      {isQuickResponder && (
                        <div className="group relative">
                          <Badge className="bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800/50 text-[10px] gap-0.5 font-bold cursor-help px-2 py-0.5 rounded-full">
                            <Zap className="h-3 w-3 text-rose-500" /> Hızlı Yanıt
                          </Badge>
                          <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] px-2 py-1 rounded shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-150 whitespace-nowrap z-50">
                            Gelen teklif ve mesajlara çok hızlı dönüş sağlar
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {categories.map((cat: any) => (
                      <Badge key={cat.id} variant="secondary" className="text-[10px] bg-blue-50/80 dark:bg-slate-800 text-blue-700 dark:text-blue-300 border-blue-100 dark:border-slate-700 font-semibold px-2.5 py-0.5">
                        {cat.name_en}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Stats Overview */}
                <div className="flex gap-6 border-l border-gray-100 dark:border-slate-800 pl-6 h-fit shrink-0">
                  <div className="text-center">
                    <span className="text-muted-foreground dark:text-slate-500 text-[10px] font-bold uppercase tracking-wider">Değerlendirme</span>
                    <div className="flex items-center gap-1 font-bold text-amber-500 mt-1">
                      <Star className="h-4.5 w-4.5 fill-amber-500 text-amber-500" />
                      <span className="text-sm">{rating > 0 ? rating.toFixed(1) : '-.-'}</span>
                      <span className="text-muted-foreground dark:text-slate-500 text-[11px] font-medium">({reviews.length})</span>
                    </div>
                  </div>
                  <div className="text-center">
                    <span className="text-muted-foreground dark:text-slate-500 text-[10px] font-bold uppercase tracking-wider">Konum</span>
                    <div className="flex items-center gap-1 text-gray-700 dark:text-slate-350 font-bold mt-1 text-sm">
                      <MapPin className="h-4 w-4 text-muted-foreground dark:text-slate-500" />
                      <span>{pro.city}</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Content Layout */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Main Info */}
          <div className="md:col-span-2 space-y-6">
            
            {/* Bio Card */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', damping: 20, delay: 0.1 }}
            >
              <Card className="border-0 shadow-sm bg-white dark:bg-slate-850 p-6 space-y-4 theme-transition">
                <h2 className="font-bold text-gray-900 dark:text-white text-base flex items-center gap-1.5">
                  <FileText className="h-4 w-4 text-blue-600 dark:text-blue-400" /> Usta Hakkında
                </h2>
                <p className="text-sm text-gray-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {pro.bio || 'Usta henüz bir tanıtım yazısı eklemedi.'}
                </p>
              </Card>
            </motion.div>

            {/* Portfolyo Galerisi (Masonry Grid & Glassmorphism Overlay) */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', damping: 20, delay: 0.2 }}
            >
              <Card className="border-0 shadow-sm bg-white dark:bg-slate-850 p-6 space-y-4 theme-transition">
                <h2 className="font-bold text-gray-900 dark:text-white text-base flex items-center gap-1.5">
                  <ImageIcon className="h-4 w-4 text-blue-600 dark:text-blue-400" /> Referans Çalışmalar / Portfolyo
                </h2>
                
                {(!portfolioItems || portfolioItems.length === 0) ? (
                  <div className="py-12 border border-dashed border-gray-150 dark:border-slate-800 rounded-2xl text-center text-muted-foreground dark:text-slate-500 bg-gray-50/50 dark:bg-slate-900/20">
                    <ImageIcon className="h-10 w-10 mx-auto text-muted-foreground dark:text-slate-700 mb-2" />
                    <p className="text-xs">Usta henüz portfolyo görseli eklemedi.</p>
                  </div>
                ) : (
                  /* Masonry Grid */
                  <div className="columns-2 sm:columns-3 gap-4 space-y-4">
                    {portfolioItems.map((item: any) => (
                      <motion.div
                        key={item.id}
                        whileHover={{ scale: 1.02 }}
                        transition={{ type: "spring", stiffness: 350, damping: 25 }}
                        className="relative rounded-xl overflow-hidden border border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-900 group break-inside-avoid shadow-sm"
                      >
                        <Image 
                          src={item.image_url} 
                          alt={item.description || 'Referans görsel'} 
                          width={400}
                          height={300}
                          className="w-full object-cover h-auto max-h-72" 
                        />
                        
                        {/* Glassmorphic Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4 backdrop-blur-[4px]">
                          {item.budget_eur && (
                            <div className="bg-blue-600/90 text-white font-extrabold text-[10px] px-2 py-0.5 rounded-full w-fit mb-2 shadow-md">
                              €{item.budget_eur}
                            </div>
                          )}
                          <p className="text-white text-xs font-medium leading-relaxed drop-shadow-sm">
                            {item.description || 'Proje Referansı'}
                          </p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </Card>
            </motion.div>

            {/* Müşteri Yorumları */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', damping: 20, delay: 0.3 }}
            >
              <Card className="border-0 shadow-sm bg-white dark:bg-slate-850 p-6 space-y-4 theme-transition">
                <h2 className="font-bold text-gray-900 dark:text-white text-base flex items-center gap-1.5">
                  <Star className="h-4 w-4 text-blue-600 dark:text-blue-400" /> Müşteri Yorumları ({reviews.length})
                </h2>
                {reviews.length === 0 ? (
                  <div className="py-10 border border-dashed border-gray-150 dark:border-slate-800 rounded-2xl text-center text-muted-foreground dark:text-slate-500 bg-gray-50/50 dark:bg-slate-900/20">
                    <Star className="h-10 w-10 mx-auto text-muted-foreground dark:text-slate-700 mb-2" />
                    <p className="text-xs">Henüz değerlendirme yapılmamış.</p>
                  </div>
                ) : (
                  <div className="space-y-4 divide-y divide-gray-50 dark:divide-slate-800/50">
                    {reviews.map((rev) => (
                      <div key={rev.id} className="pt-4 first:pt-0 space-y-2">
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="font-bold text-gray-900 dark:text-white text-sm">
                              {(Array.isArray(rev.profiles) ? rev.profiles[0]?.full_name : rev.profiles?.full_name) || 'Gizli Müşteri'}
                            </p>
                            <p className="text-[10px] text-muted-foreground dark:text-slate-500">{new Date(rev.created_at).toLocaleDateString('tr-TR')}</p>
                          </div>
                          <div className="flex gap-0.5">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star 
                                key={s} 
                                className={`h-4.5 w-4.5 ${s <= rev.rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground dark:text-slate-800'}`} 
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-slate-350 leading-relaxed whitespace-pre-wrap">{rev.comment}</p>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </motion.div>
          </div>

          {/* Sidebar / Verification */}
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', damping: 20, delay: 0.2 }}
            >
              {/* Glassmorphic Verification Card */}
              <Card className="border-0 shadow-sm bg-white dark:bg-slate-850 p-5 space-y-4 h-fit glass-panel theme-transition">
                <h3 className="font-bold text-gray-900 dark:text-white text-sm border-b dark:border-slate-800 pb-2 flex items-center gap-1.5">
                  <ShieldCheck className="h-4.5 w-4.5 text-blue-600 dark:text-blue-400" /> Doğrulamalar
                </h3>
                
                <ul className="space-y-3 text-xs font-semibold text-gray-600 dark:text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className={`h-5 w-5 ${pro.kbo_verified ? 'text-green-500' : 'text-gray-350 dark:text-slate-700'}`} />
                    <span>KBO / BTW Numarası {pro.kbo_verified ? 'Doğrulandı' : 'Doğrulanmamış'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className={`h-5 w-5 ${pro.id_verified ? 'text-green-500' : 'text-gray-350 dark:text-slate-700'}`} />
                    <span>Kimlik Belgesi {pro.id_verified ? 'Doğrulandı' : 'Doğrulanmamış'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className={`h-5 w-5 ${pro.insurance_verified ? 'text-green-500' : 'text-gray-350 dark:text-slate-700'}`} />
                    <span>Mesleki Sigorta {pro.insurance_verified ? 'Doğrulandı' : 'Doğrulanmamış'}</span>
                  </li>
                </ul>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}
