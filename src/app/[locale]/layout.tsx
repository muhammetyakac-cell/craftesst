import '../globals.css';
import { Inter } from 'next/font/google';
import { MotionProvider } from '@/components/providers/MotionProvider';
import { ThemeProvider } from '@/components/theme/ThemeProvider';
import { I18nProvider } from '@/components/providers/I18nProvider';
import { getDictionary, getTranslator } from '@/lib/i18n';
import { Metadata } from 'next';

const inter = Inter({ subsets: ['latin'] });

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslator(locale);

  return {
    title: t('meta.title') !== 'meta.title' ? t('meta.title') : 'craftmatch.be — Belçika Ev Tamiri & Usta Bulma Platformu',
    description: t('meta.description') !== 'meta.description' ? t('meta.description') : 'Evinizdeki her türlü tamir ve tadilat işi için güvenilir ustalar bulun. Brüksel, Gent, Antwerp ve tüm Belçika genelinde onaylı ustalar.',
    keywords: ['craftmatch', 'Belçika', 'usta', 'tamir', 'tadilat', 'elektrikçi', 'tesisatçı', 'Brüksel'],
    openGraph: {
      title: t('meta.og_title') !== 'meta.og_title' ? t('meta.og_title') : 'craftmatch.be — Belçika Ev Tamiri & Usta Bulma',
      description: t('meta.og_description') !== 'meta.og_description' ? t('meta.og_description') : 'Evinizdeki her türlü tamir ve tadilat işi için güvenilir ustalar bulun.',
      url: 'https://craftmatch.be',
      siteName: 'craftmatch.be',
      locale: locale === 'nl' ? 'nl_BE' : locale === 'fr' ? 'fr_BE' : locale === 'en' ? 'en_US' : 'tr_TR',
      type: 'website',
    },
  };
}

import { TooltipProvider } from '@/components/ui/tooltip';
import { Toaster } from '@/components/ui/sonner';
import { CommandPalette } from '@/components/providers/CommandPalette';

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const dictionary = await getDictionary(locale);

  return (
    <html lang={locale} suppressHydrationWarning>
      <body className={`${inter.className} bg-background text-foreground antialiased`}>
        <I18nProvider locale={locale} dictionary={dictionary}>
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
            <TooltipProvider>
              <CommandPalette />
              <MotionProvider>
                <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-primary text-primary-foreground px-4 py-2 rounded-md z-50">
                  {dictionary?.common?.skip_to_content || 'İçeriğe atla / Skip to content'}
                </a>
                <div className="min-h-screen flex flex-col" id="main-content">
                  {children}
                </div>
              </MotionProvider>
            </TooltipProvider>
          </ThemeProvider>
        </I18nProvider>
        <Toaster />
      </body>
    </html>
  );
}