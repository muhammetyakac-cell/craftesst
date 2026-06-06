'use client';

import { motion } from 'framer-motion';
import { staggerContainer, fadeIn, hoverLift } from '@/lib/animation';
import { useIntersection } from '@/hooks/use-intersection';
import Link from 'next/link';
import { Star, ChevronRight, Zap, Wrench, Paintbrush, Hammer, Key, Thermometer, Sparkles, Home } from 'lucide-react';
import { useTranslation } from '@/components/providers/I18nProvider';

// Icon map — icon name string → component
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Zap, Wrench, Paintbrush, Hammer, Key, Thermometer, Sparkles, Home,
};

interface CategoryItem {
  slug: string;
  iconName: string;
  name: string;
  color: string;
  rating: string;
  reviews: string;
  weeklyRequests?: number;
}

interface AnimatedCategoryGridProps {
  categories: CategoryItem[];
  locale: string;
}

export function AnimatedCategoryGrid({ categories, locale }: AnimatedCategoryGridProps) {
  const { ref, isInView } = useIntersection({ threshold: 0.1, triggerOnce: true });
  const { t } = useTranslation();

  return (
    <motion.div
      ref={ref}
      variants={staggerContainer}
      initial="initial"
      animate={isInView ? 'animate' : 'initial'}
      className="grid grid-cols-2 md:grid-cols-4 gap-4"
    >
      {categories.map((cat, i) => {
        const IconComp = iconMap[cat.iconName];
        return (
          <motion.div key={i} variants={fadeIn} {...hoverLift}>
            <Link 
              href={`/${locale}/jobs/new?category=${cat.slug}`}
              className="flex flex-col rounded-2xl border border-border bg-card hover:border-primary/30 hover:shadow-lg transition-all duration-300 group overflow-hidden relative"
            >
              {cat.weeklyRequests && (
                <div className="absolute top-2.5 right-2.5 bg-accent/10 border border-accent/20 px-2 py-0.5 rounded-lg text-[9px] font-extrabold text-accent tracking-wide uppercase select-none z-10">
                  🔥 {cat.weeklyRequests} {t('common.demand')}
                </div>
              )}
              <div className="p-6 flex flex-col items-center md:items-start text-center md:text-left space-y-4">
                <div className={`h-12 w-12 rounded-xl ${cat.color} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                  {IconComp && <IconComp className="h-6 w-6" aria-hidden="true" />}
                </div>
                <div>
                  <h3 className="font-bold text-foreground text-base flex items-center gap-1 group-hover:text-primary transition-colors">
                    {cat.name} <ChevronRight className="h-4 w-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" aria-hidden="true" />
                  </h3>
                  <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground font-semibold justify-center md:justify-start">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                    <span className="text-gray-600">{cat.rating}</span>
                    <span>({cat.reviews})</span>
                  </div>
                </div>
              </div>
            </Link>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
