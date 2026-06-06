'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog'
import { withdrawProposal } from '@/app/actions/proposals'
import { useRouter } from 'next/navigation'
import { useTranslation } from '@/components/providers/I18nProvider'

interface WithdrawProposalButtonProps {
  proposalId: number
  locale?: string
}

export function WithdrawProposalButton({ proposalId }: WithdrawProposalButtonProps) {
  const { t } = useTranslation()
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const router = useRouter()

  const handleWithdraw = async () => {
    setLoading(true)
    const res = await withdrawProposal(proposalId)
    setLoading(false)
    setOpen(false)
    if (res.success) {
      router.refresh()
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" size="sm" className="text-red-600 border-red-200 hover:bg-red-50 gap-1.5" />}>
        Geri Çek
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('proposals.withdrawTitle')}</DialogTitle>
          <DialogDescription>
            {t('proposals.withdrawConfirm')}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex gap-2">
          <DialogClose render={<Button variant="outline" />}>
            {t('proposals.cancel')}
          </DialogClose>
          <Button
            onClick={handleWithdraw}
            disabled={loading}
            className="bg-red-600 hover:bg-red-700 text-white"
          >
            {loading ? t('proposals.withdrawing') : t('proposals.yesWithdraw')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
