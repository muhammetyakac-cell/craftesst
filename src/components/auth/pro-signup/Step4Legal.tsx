'use client'

import { slideVariants } from './shared'

import { motion } from 'framer-motion'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AlertCircle, ArrowLeft } from 'lucide-react'
import { FormMessage } from '@/components/ui/form-message'
import { Checkbox } from '@/components/ui/checkbox'

interface Step4Props {
  direction: number;
  t: (key: string) => string;
  error: string | null;
  shake?: boolean;
  loading: boolean;
  kboNumber: string;
  setKboNumber: (val: string) => void;
  btwNumber: string;
  setBtwNumber: (val: string) => void;
  termsAccepted: boolean;
  setTermsAccepted: (val: boolean) => void;
  fieldErrors?: Record<string, string>;
  setFieldErrors?: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  onSubmit: () => void;
  onPrev: () => void;
}

export function Step4Legal({
  direction, t, error, shake, loading,
  kboNumber, setKboNumber, btwNumber, setBtwNumber,
  termsAccepted, setTermsAccepted, fieldErrors = {}, setFieldErrors,
  onSubmit, onPrev
}: Step4Props) {
  return (
    <motion.div
      key="step4"
      custom={direction}
      variants={slideVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="w-full absolute inset-x-0"
    >
      <div className="space-y-2 mb-6">
        <h2 className="text-2xl font-bold tracking-tight">{t('auth.proOnboardTitleStep4')}</h2>
        <p className="text-muted-foreground">{t('auth.proOnboardDescStep4')}</p>
      </div>
      <div className={`space-y-4 ${shake ? 'animate-shake' : ''}`}>
        {error && <FormMessage message={error} type="error" />}
        <div className="space-y-2">
          <Label htmlFor="kbo" className="font-semibold">{t('auth.proKboLabel')}</Label>
          <Input id="kbo" placeholder={t('auth.proKboPlaceholder')} value={kboNumber} onChange={e => setKboNumber(e.target.value)} className="h-11 px-4 rounded-xl bg-muted/50 border-transparent focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20" />
          <p className="text-xs text-muted-foreground mt-1.5 ml-1">{t('auth.proKboHint')}</p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="btw" className="font-semibold">{t('auth.proBtwLabel')}</Label>
          <Input id="btw" placeholder={t('auth.proBtwPlaceholder')} value={btwNumber} onChange={e => setBtwNumber(e.target.value)} className="h-11 px-4 rounded-xl bg-muted/50 border-transparent focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20" />
        </div>

        <div className="mt-4 pt-4 border-t border-border">
          <div className="flex items-start space-x-3 mt-4 bg-muted/30 p-3 rounded-xl border border-border/50">
            <Checkbox 
              id="terms" 
              checked={termsAccepted}
              onCheckedChange={(checked) => {
                setTermsAccepted(checked as boolean)
                if (checked && fieldErrors?.termsAccepted && setFieldErrors) {
                  setFieldErrors(prev => ({ ...prev, termsAccepted: '' }))
                }
              }}
              className={fieldErrors?.termsAccepted ? "border-destructive mt-0.5" : "mt-0.5"}
            />
            <div className="grid gap-1.5 leading-none">
              <label
                htmlFor="terms"
                className="text-sm font-medium leading-tight peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
              >
                {t('auth.acceptTermsAndConditions')}
              </label>
              <p className="text-xs text-muted-foreground">
                {t('auth.termsDesc')}
              </p>
            </div>
          </div>
          <FormMessage message={fieldErrors?.termsAccepted} type="error" />
        </div>

        <div className="flex gap-3 mt-6">
          <Button variant="outline" className="flex-1 h-11 rounded-xl font-bold" onClick={onPrev} disabled={loading}>
            <ArrowLeft className="mr-2 h-4 w-4" /> {t('auth.backBtn')}
          </Button>
          <Button
            className="flex-1 h-11 rounded-xl font-bold shadow-lg shadow-primary/25"
            disabled={loading}
            onClick={onSubmit}
          >
            {loading ? t('auth.savingBtn') : t('auth.submitForApprovalBtn')}
          </Button>
        </div>
      </div>
    </motion.div>
  )
}
