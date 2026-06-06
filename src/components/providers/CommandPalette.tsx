'use client'

import { useEffect, useState } from 'react'
import { Command } from 'cmdk'
import { useRouter } from 'next/navigation'
import { useTranslation } from './I18nProvider'

const COMMANDS = [
  { id: 'new-job', label: 'Yeni İş Talebi Oluştur', href: '/jobs/new', keywords: ['create', 'job', 'request', 'talep'] },
  { id: 'search-pro', label: 'Usta Ara', href: '/search', keywords: ['find', 'pro', 'search', 'ara'] },
  { id: 'settings', label: 'Ayarlar', href: '/settings', keywords: ['settings', 'preferences', 'ayar'] },
  { id: 'wallet', label: 'Cüzdanım', href: '/wallet', keywords: ['wallet', 'balance', 'cüzdan', 'bakiye'] },
  { id: 'help', label: 'Yardım', href: '/help', keywords: ['help', 'support', 'yardım'] },
]

export function CommandPalette() {
  const [open, setOpen] = useState(false)
  const router = useRouter()
  const { t } = useTranslation()

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen(o => !o)
      }
    }
    document.addEventListener('keydown', down)
    return () => document.removeEventListener('keydown', down)
  }, [])

  return (
    <Command.Dialog
      open={open}
      onOpenChange={setOpen}
      label={t('a11y.commandPalette') || 'Komut paleti'}
      className="fixed top-1/4 left-1/2 -translate-x-1/2 w-full max-w-lg rounded-xl border border-border bg-popover text-popover-foreground shadow-lg z-[100] overflow-hidden"
    >
      <Command.Input
        placeholder={t('common.search') || 'Komut veya sayfa ara...'}
        className="w-full px-4 py-4 bg-transparent border-b border-border focus:outline-none text-base outline-none"
      />
      <Command.List className="max-h-80 overflow-y-auto p-2">
        <Command.Empty className="py-6 text-center text-sm text-muted-foreground">
          Sonuç bulunamadı
        </Command.Empty>
        {COMMANDS.map(cmd => (
          <Command.Item
            key={cmd.id}
            value={cmd.label + ' ' + cmd.keywords.join(' ')}
            onSelect={() => {
              router.push(cmd.href)
              setOpen(false)
            }}
            className="flex items-center gap-3 px-3 py-3 rounded-md cursor-pointer aria-selected:bg-accent aria-selected:text-accent-foreground text-sm hover:bg-muted"
          >
            <span>{cmd.label}</span>
          </Command.Item>
        ))}
      </Command.List>
    </Command.Dialog>
  )
}
