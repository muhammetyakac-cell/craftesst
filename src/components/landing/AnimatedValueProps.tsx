'use client';

import { motion } from 'framer-motion';
import { staggerContainer, fadeIn, hoverLift } from '@/lib/animation';
import { useIntersection } from '@/hooks/use-intersection';
import { Card, CardContent } from "@/components/ui/card";
import { Shield, Clock, Wrench } from "lucide-react";

// Icon map — icon name string → component
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Shield, Clock, Wrench,
};

interface FeatureItem {
  iconName: string;
  iconBgClass: string;
  iconClass: string;
  title: string;
  desc: string;
}

interface AnimatedValuePropsProps {
  features: FeatureItem[];
}

export function AnimatedValueProps({ features }: AnimatedValuePropsProps) {
  const { ref, isInView } = useIntersection({ threshold: 0.15, triggerOnce: true });

  return (
    <motion.div
      ref={ref}
      variants={staggerContainer}
      initial="initial"
      animate={isInView ? 'animate' : 'initial'}
      className="grid md:grid-cols-3 gap-8"
    >
      {features.map((feature, i) => {
        const IconComp = iconMap[feature.iconName];
        return (
          <motion.div key={i} variants={fadeIn} {...hoverLift}>
            <Card className="border-0 shadow-xs bg-muted/50 hover:bg-card hover:shadow-lg transition-all duration-300 group p-2">
              <CardContent className="pt-8 pb-6 px-6 space-y-4">
                <div className={`h-14 w-14 rounded-2xl ${feature.iconBgClass} flex items-center justify-center group-hover:bg-primary transition-colors duration-300`}>
                  {IconComp && <IconComp className={`h-7 w-7 ${feature.iconClass} group-hover:text-primary-foreground transition-colors duration-300`} aria-hidden="true" />}
                </div>
                <h3 className="text-xl font-bold text-foreground">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed text-sm">{feature.desc}</p>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
