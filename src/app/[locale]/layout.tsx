import '../globals.css';
import { Inter } from 'next/font/google';
import { MotionProvider } from '@/components/providers/MotionProvider';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'craftmatch.be — Belçika Ev Tamiri & Usta Bulma Platformu',
  description: 'Evinizdeki her türlü tamir ve tadilat işi için güvenilir ustalar bulun. Brüksel, Gent, Antwerp ve tüm Belçika genelinde onaylı ustalar.',
  keywords: ['craftmatch', 'Belçika', 'usta', 'tamir', 'tadilat', 'elektrikçi', 'tesisatçı', 'Brüksel'],
  openGraph: {
    title: 'craftmatch.be — Belçika Ev Tamiri & Usta Bulma',
    description: 'Evinizdeki her türlü tamir ve tadilat işi için güvenilir ustalar bulun.',
    url: 'https://craftmatch.be',
    siteName: 'craftmatch.be',
    locale: 'nl_BE',
    type: 'website',
  },
};

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  return (
    <html lang={locale}>
      <body className={inter.className}>
        <MotionProvider>
          <div className="min-h-screen flex flex-col bg-white">
            {children}
          </div>
        </MotionProvider>
      </body>
    </html>
  );
}