'use client'

import { slideVariants } from './shared'

import { motion } from 'framer-motion'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { AlertCircle, ArrowRight } from 'lucide-react'
import { buttonPress } from '@/lib/animation'
import { FormMessage } from '@/components/ui/form-message'

interface Step2Props {
  direction: number;
  t: (key: string) => string;
  error: string | null;
  shake?: boolean;
  displayName: string;
  setDisplayName: (val: string) => void;
  bio: string;
  setBio: (val: string) => void;
  phone: string;
  setPhone: (val: string) => void;
  city: string;
  setCity: (val: string) => void;
  postalCode: string;
  setPostalCode: (val: string) => void;
  fieldErrors?: Record<string, string>;
  setFieldErrors?: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  onNext: () => void;
}

export function Step2BasicInfo({
  direction, t, error, shake,
  displayName, setDisplayName, bio, setBio, phone, setPhone,
  city, setCity, postalCode, setPostalCode, fieldErrors = {}, setFieldErrors, onNext
}: Step2Props) {
  return (
    <motion.div
      key="step2"
      custom={direction}
      variants={slideVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="w-full absolute inset-x-0"
    >
      <div className="space-y-2 mb-6">
        <h2 className="text-2xl font-bold tracking-tight">{t('auth.proOnboardTitleStep2')}</h2>
        <p className="text-muted-foreground">{t('auth.proOnboardDescStep2')}</p>
      </div>
      <div className={`space-y-4 ${shake ? 'animate-shake' : ''}`}>
        {error && <FormMessage message={error} type="error" />}
        <div className="space-y-2">
          <Label htmlFor="displayName" className="font-semibold">{t('auth.proDisplayNameLabel')}</Label>
          <Input 
            id="displayName" 
            placeholder={t('auth.proDisplayNamePlaceholder')} 
            value={displayName} 
            onChange={e => {
              setDisplayName(e.target.value)
              if (fieldErrors?.displayName && setFieldErrors) setFieldErrors(prev => ({ ...prev, displayName: '' }))
            }} 
            className={fieldErrors?.displayName ? "border-destructive focus-visible:ring-destructive" : "h-11 px-4 rounded-xl bg-muted/50 border-transparent focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20"} 
          />
          <FormMessage message={fieldErrors?.displayName} type="error" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="bio" className="font-semibold">{t('auth.proBioLabel')}</Label>
          <Textarea 
            id="bio" 
            placeholder={t('auth.proBioPlaceholder')} 
            value={bio} 
            onChange={e => setBio(e.target.value)} 
            rows={3} 
            className="px-4 py-3 rounded-xl bg-muted/50 border-transparent focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20 resize-none" 
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone" className="font-semibold">{t('auth.proPhoneLabel')}</Label>
          <Input 
            id="phone" 
            placeholder={t('auth.proPhonePlaceholder')} 
            value={phone} 
            onChange={e => {
              setPhone(e.target.value)
              if (fieldErrors?.phone && setFieldErrors) setFieldErrors(prev => ({ ...prev, phone: '' }))
            }} 
            className={fieldErrors?.phone ? "border-destructive focus-visible:ring-destructive" : "h-11 px-4 rounded-xl bg-muted/50 border-transparent focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20"} 
          />
          <FormMessage message={fieldErrors?.phone} type="error" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="city" className="font-semibold">{t('auth.proCityLabel')}</Label>
            <Input 
              id="city" 
              placeholder={t('auth.proCityPlaceholder')} 
              value={city} 
              onChange={e => {
                setCity(e.target.value)
                if (fieldErrors?.city && setFieldErrors) setFieldErrors(prev => ({ ...prev, city: '' }))
              }} 
              className={fieldErrors?.city ? "border-destructive focus-visible:ring-destructive" : "h-11 px-4 rounded-xl bg-muted/50 border-transparent focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20"} 
            />
            <FormMessage message={fieldErrors?.city} type="error" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="postalCode" className="font-semibold">{t('auth.proPostalLabel')}</Label>
            <Input 
              id="postalCode" 
              placeholder={t('auth.proPostalPlaceholder')} 
              value={postalCode} 
              onChange={e => {
                setPostalCode(e.target.value)
                if (fieldErrors?.postalCode && setFieldErrors) setFieldErrors(prev => ({ ...prev, postalCode: '' }))
              }} 
              className={fieldErrors?.postalCode ? "border-destructive focus-visible:ring-destructive" : "h-11 px-4 rounded-xl bg-muted/50 border-transparent focus-visible:bg-transparent focus-visible:ring-2 focus-visible:ring-primary/20"} 
            />
            <FormMessage message={fieldErrors?.postalCode} type="error" />
          </div>
        </div>
        <motion.div {...buttonPress} className="pt-2">
          <Button
            className="w-full h-11 text-base font-bold rounded-xl shadow-lg shadow-primary/25"
            onClick={onNext}
          >
            {t('auth.continueBtn')} <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </motion.div>
      </div>
    </motion.div>
  )
}
