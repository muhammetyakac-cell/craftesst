'use client';

import { useRef, useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { subscribeToNewsletter } from '@/app/actions/newsletter';
import { toast } from 'sonner';

interface NewsletterFormProps {
  label: string;
  placeholder: string;
  buttonText: string;
}

export function NewsletterForm({ label, placeholder, buttonText }: NewsletterFormProps) {
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  const handleSubmit = (formData: FormData) => {
    startTransition(async () => {
      const result = await subscribeToNewsletter(formData);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success(result.message, {
          action: {
            label: 'Ayarlar',
            onClick: () => console.log('Abonelik ayarları'),
          },
          duration: 5000,
        });
        formRef.current?.reset();
      }
    });
  };

  return (
    <form ref={formRef} action={handleSubmit} className="flex gap-2 w-full max-w-md mx-auto lg:ml-auto">
      <label htmlFor="newsletter-email" className="sr-only">
        {label}
      </label>
      <input 
        type="email" 
        id="newsletter-email"
        name="email"
        placeholder={placeholder} 
        required
        disabled={isPending}
        className="flex-1 h-11 px-4 rounded-xl bg-card border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors disabled:opacity-50"
      />
      <Button 
        type="submit" 
        disabled={isPending}
        className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold px-6 h-11 rounded-xl shadow-md shrink-0 disabled:opacity-50"
      >
        {isPending ? '...' : buttonText}
      </Button>
    </form>
  );
}
