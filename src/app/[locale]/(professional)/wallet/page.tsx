import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ArrowLeft, Coins, Package, TrendingUp, Clock } from 'lucide-react'
import { redirect } from 'next/navigation'
import { getTranslator } from '@/lib/i18n'
import { AnimatedBalanceCard, AnimatedPackageGrid, AnimatedPackageCard } from '@/components/wallet/AnimatedWallet'
import { AnimatedSection } from '@/components/animations'

export default async function WalletPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect(`/${locale}/login`)

  const t = await getTranslator(locale)

  // Professional bilgisi
  const { data: professional } = await supabase
    .from('professionals')
    .select('id, token_balance, display_name, is_active')
    .eq('user_id', user.id)
    .single()

  // Token geçmişi
  const { data: transactions } = await supabase
    .from('token_transactions')
    .select('*')
    .eq('professional_id', professional?.id || '')
    .order('created_at', { ascending: false })
    .limit(20)

  // Token paketleri
  const { data: packages } = await supabase
    .from('token_packages')
    .select('*')
    .eq('is_active', true)
    .order('token_count', { ascending: true })

  const txTypeLabels: Record<string, string> = {
    'PURCHASE': '💳 ' + t('wallet.typePurchase'),
    'SPEND': '🔓 ' + t('wallet.typeSpend'),
    'EXPIRE': '⏰ ' + t('wallet.typeExpire'),
    'GIFT': '🎁 ' + t('wallet.typeGift'),
  }
  const txTypeColors: Record<string, string> = {
    'PURCHASE': 'text-green-600',
    'SPEND': 'text-red-600',
    'EXPIRE': 'text-yellow-600',
    'GIFT': 'text-blue-600',
  }

  return (
    <div className="flex-1 bg-gray-50">

      <div className="max-w-4xl mx-auto px-6 py-8">
        <Link href={`/${locale}/feed`} className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 mb-6">
          <ArrowLeft className="mr-1.5 h-4 w-4" /> {t('wallet.back')}
        </Link>

        {/* Bakiye Kartı — Count-up animasyonu + scale-in */}
        <AnimatedBalanceCard
          balance={professional?.token_balance || 0}
          displayName={professional?.display_name || user.email || ''}
          isActive={professional?.is_active ?? false}
        />

        {/* Token Paketleri — Stagger animasyonu */}
        <AnimatedSection as="div" className="mb-4">
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Package className="h-5 w-5 text-blue-600" /> {t('wallet.title')}
          </h2>
        </AnimatedSection>
        <AnimatedPackageGrid>
          {packages?.map((pkg: any) => {
            const isPopular = pkg.name === 'popular'
            return (
              <AnimatedPackageCard key={pkg.id}>
                <Card className={`relative overflow-hidden transition-all hover:shadow-lg ${
                  isPopular ? 'border-blue-500 shadow-md ring-2 ring-blue-100' : 'border-gray-100'
                }`}>
                  {isPopular && (
                    <div className="absolute top-0 right-0 bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
                      {t('wallet.popular')}
                    </div>
                  )}
                  <CardContent className="pt-6 pb-5 text-center">
                    <div className={`h-14 w-14 rounded-2xl mx-auto mb-4 flex items-center justify-center ${
                      isPopular ? 'bg-blue-100' : 'bg-gray-100'
                    }`}>
                      <Coins className={`h-7 w-7 ${isPopular ? 'text-blue-600' : 'text-gray-500'}`} />
                    </div>
                    <h3 className="font-bold text-lg text-gray-900 capitalize mb-1">{pkg.name}</h3>
                    <div className="flex items-baseline justify-center gap-1 mb-1">
                      <span className="text-3xl font-extrabold text-gray-900">{pkg.token_count}</span>
                      <span className="text-muted-foreground text-sm">{t('wallet.token')}</span>
                    </div>
                    <p className="text-2xl font-bold text-blue-600 mb-1">€{pkg.price_eur}</p>
                    <p className="text-xs text-muted-foreground mb-4">
                      €{(pkg.price_eur / pkg.token_count).toFixed(2)}{t('wallet.perToken')}
                    </p>
                    <Button className={`w-full rounded-lg h-10 ${
                      isPopular ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-900 hover:bg-gray-800'
                    }`}>
                      {t('wallet.buy')}
                    </Button>
                  </CardContent>
                </Card>
              </AnimatedPackageCard>
            )
          })}
        </AnimatedPackageGrid>

        {/* İşlem Geçmişi — Fade-in */}
        <AnimatedSection as="div">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-blue-600" /> {t('wallet.transactionHistory')}
          </h2>
          <Card className="border-gray-100">
            <CardContent className="p-0">
              {(!transactions || transactions.length === 0) ? (
                  <div className="py-12 text-center text-muted-foreground">
                    <Clock className="h-8 w-8 mx-auto mb-3 text-muted-foreground" />
                    <p>{t('wallet.noTransactions')}</p>
                  </div>
              ) : (
                <div className="divide-y divide-gray-50">
                  {transactions.map((tx: any) => (
                    <div key={tx.id} className="flex items-center justify-between px-5 py-4 hover:bg-gray-50/50">
                      <div className="flex items-center gap-3">
                        <span className="text-lg">{txTypeLabels[tx.type]?.split(' ')[0]}</span>
                        <div>
                          <p className="text-sm font-medium text-gray-800">
                            {txTypeLabels[tx.type]?.split(' ').slice(1).join(' ')}
                            {tx.package_name && tx.type === 'PURCHASE' && ` — ${tx.package_name}`}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(tx.created_at).toLocaleDateString(locale, {
                              day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={`text-sm font-bold ${txTypeColors[tx.type]}`}>
                          {tx.amount > 0 ? '+' : ''}{tx.amount}
                        </span>
                        <p className="text-xs text-muted-foreground">{t('wallet.balanceAfter')}: {tx.balance_after}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </AnimatedSection>
      </div>
    </div>
  )
}