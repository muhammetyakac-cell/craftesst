'use client';

import { motion } from 'framer-motion';
import { staggerContainerSlow, fadeInUp, fadeIn, scaleIn } from '@/lib/animation';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";

interface AnimatedHeroProps {
  locale: string;
  badge: string;
  title: string;
  subtitle: string;
  searchPlaceholder: string;
  searchBtn: string;
  proCount: number;
  jobCount: number;
}

export function AnimatedHero({
  locale,
  badge,
  title,
  subtitle,
  searchPlaceholder,
  searchBtn,
  proCount,
  jobCount,
}: AnimatedHeroProps) {
  return (
    <section className="relative px-6 py-28 md:py-36 pb-36 md:pb-44 flex flex-col items-center justify-center text-center overflow-hidden bg-gray-900 text-white [clip-path:polygon(0_0,_100%_0,_100%_93%,_0_100%)]">
      <div 
        className="absolute inset-0 bg-cover bg-center opacity-60" 
        style={{ backgroundImage: "url('/images/hero_background.png')" }} 
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/45 to-black/85" />

      <motion.div
        className="max-w-4xl mx-auto space-y-6 relative z-10"
        variants={staggerContainerSlow}
        initial="initial"
        animate="animate"
      >
        {/* Badge — ilk animasyon */}
        <motion.div variants={fadeIn}>
          <Badge variant="secondary" className="px-4 py-1.5 rounded-full bg-accent/90 text-accent-foreground border-0 text-sm font-semibold tracking-wide shadow-md">
            {badge}
          </Badge>
        </motion.div>

        {/* Başlık — ikinci animasyon */}
        <motion.h1
          variants={fadeInUp}
          className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-tight"
        >
          {title}
        </motion.h1>

        {/* Alt yazı — üçüncü animasyon */}
        <motion.p
          variants={fadeIn}
          className="text-lg md:text-xl text-gray-200 max-w-2xl mx-auto font-medium"
        >
          {subtitle}
        </motion.p>

        {/* Arama çubuğu — dördüncü animasyon */}
        <motion.div variants={scaleIn} className="w-full max-w-xl mx-auto pt-4">
          <form action={`/${locale}/jobs/new`} method="GET" className="flex items-center bg-white p-2 rounded-2xl md:rounded-full shadow-2xl border border-gray-100 flex-col md:flex-row gap-2">
            <div className="flex-1 flex items-center gap-2.5 px-3 w-full">
              <Search className="h-5 w-5 text-gray-400 shrink-0" aria-hidden="true" />
              <input 
                type="text" 
                name="query"
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="w-full bg-transparent border-0 outline-none text-gray-800 text-sm md:text-base h-11 placeholder-gray-400"
                required
              />
            </div>
            <Button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-8 h-11 rounded-xl md:rounded-full w-full md:w-auto shadow-md">
              {searchBtn}
            </Button>
          </form>
        </motion.div>

        {/* Canlı İstatistik Barı — beşinci animasyon */}
        <motion.div 
          variants={fadeIn} 
          className="flex flex-wrap items-center justify-center gap-x-4 gap-y-3 pt-6 text-xs md:text-sm text-gray-300 font-medium"
        >
          <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/5 shadow-inner">
            <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
            <span><strong>{proCount}+</strong> {locale === 'tr' ? 'Onaylı Usta' : locale === 'fr' ? 'Artisans Vérifiés' : 'Geverifieerde Vakmannen'}</span>
          </div>
          <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/5 shadow-inner">
            <span className="h-2 w-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)]" />
            <span><strong>{jobCount}+</strong> {locale === 'tr' ? 'İş Talebi' : locale === 'fr' ? 'Demandes de Travaux' : 'Klusaanvragen'}</span>
          </div>
          <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/5 shadow-inner">
            <span className="text-amber-400">★</span>
            <span><strong>4.9</strong> {locale === 'tr' ? 'Müşteri Puanı' : locale === 'fr' ? 'Évaluation Client' : 'Klantbeoordeling'}</span>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
