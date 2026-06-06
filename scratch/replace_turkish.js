const fs = require('fs');
const path = require('path');

function replaceInFile(filePath, replacements) {
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Ensure useTranslation is imported if we are using it
  if (content.includes("t('") || replacements.some(r => r.to.includes("t('"))) {
    if (!content.includes('useTranslation')) {
      // Find the last import
      const lastImportIndex = content.lastIndexOf('import ');
      const endOfLastImport = content.indexOf('\n', lastImportIndex);
      content = content.slice(0, endOfLastImport + 1) + "import { useTranslation } from '@/components/providers/I18nProvider'\n" + content.slice(endOfLastImport + 1);
    }
    // ensure const { t } = useTranslation() exists in the component
    // this is a bit tricky, let's just do it manually for components where we know it's missing.
  }

  for (const { from, to } of replacements) {
    content = content.replace(from, to);
  }
  
  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Updated ${filePath}`);
}

const basePath = process.cwd();

// 1. AuthSplitLayout
replaceInFile(path.join(basePath, 'src/components/layout/AuthSplitLayout.tsx'), [
  {
    from: "import { Wrench } from 'lucide-react'",
    to: "import { Wrench } from 'lucide-react'\nimport { useTranslation } from '@/components/providers/I18nProvider'"
  },
  {
    from: "export function AuthSplitLayout({ children, locale, imageSrc, quote, quoteAuthor, reverse = false }: AuthSplitLayoutProps) {",
    to: "export function AuthSplitLayout({ children, locale, imageSrc, quote, quoteAuthor, reverse = false }: AuthSplitLayoutProps) {\n  const { t } = useTranslation()"
  },
  {
    from: "&copy; {new Date().getFullYear()} craftmatch.be. Tüm hakları saklıdır.",
    to: "&copy; {new Date().getFullYear()} craftmatch.be. {t('auth.allRightsReserved')}"
  }
]);

// 2. ChatBox.tsx
replaceInFile(path.join(basePath, 'src/components/chat/ChatBox.tsx'), [
  {
    from: "import { formatDistanceToNow } from 'date-fns'",
    to: "import { formatDistanceToNow } from 'date-fns'\nimport { useTranslation } from '@/components/providers/I18nProvider'"
  },
  {
    from: "export function ChatBox({ jobId, customerId, proId, currentUserId }: ChatBoxProps) {",
    to: "export function ChatBox({ jobId, customerId, proId, currentUserId }: ChatBoxProps) {\n  const { t } = useTranslation()"
  },
  { from: "Sohbet Açık", to: "{t('chat.chatOpen')}" },
  { from: "Mesajlar yükleniyor...", to: "{t('chat.loadingMessages')}" },
  { from: "Henüz mesaj yok.<br/>Sohbete başlamak için aşağıdan mesaj gönderin.", to: "<div dangerouslySetInnerHTML={{ __html: t('chat.noMessages') + '<br/>' + t('chat.startChat') }} />" },
  { from: "Henüz mesaj yok.<br />\n          Sohbete başlamak için aşağıdan mesaj gönderin.", to: "<div dangerouslySetInnerHTML={{ __html: t('chat.noMessages') + '<br/>' + t('chat.startChat') }} />" }
]);

// 3. NotificationBell.tsx
replaceInFile(path.join(basePath, 'src/components/notifications/NotificationBell.tsx'), [
  {
    from: "import { formatDistanceToNow } from 'date-fns'",
    to: "import { formatDistanceToNow } from 'date-fns'\nimport { useTranslation } from '@/components/providers/I18nProvider'"
  },
  {
    from: "export function NotificationBell({ userId }: { userId: string }) {",
    to: "export function NotificationBell({ userId }: { userId: string }) {\n  const { t } = useTranslation()"
  },
  { from: "Tümünü Okundu İşaretle", to: "{t('notifications.markAllRead')}" },
  { from: "Okunmamış bildiriminiz yok.", to: "{t('notifications.noUnread')}" },
  { from: 'title="Okundu olarak işaretle"', to: 'title={t("notifications.markAsRead")}' }
]);

// 4. WithdrawProposalButton.tsx
replaceInFile(path.join(basePath, 'src/components/shared/WithdrawProposalButton.tsx'), [
  {
    from: "import { useState } from 'react'",
    to: "import { useState } from 'react'\nimport { useTranslation } from '@/components/providers/I18nProvider'"
  },
  {
    from: "export function WithdrawProposalButton({ proposalId, onWithdrawn }: WithdrawProposalButtonProps) {",
    to: "export function WithdrawProposalButton({ proposalId, onWithdrawn }: WithdrawProposalButtonProps) {\n  const { t } = useTranslation()"
  },
  { from: ">Geri Çek<", to: ">{t('proposals.withdrawBtn')}<" },
  { from: "<DialogTitle>Teklifi Geri Çek</DialogTitle>", to: "<DialogTitle>{t('proposals.withdrawTitle')}</DialogTitle>" },
  { from: "Bu teklifi geri çekmek istediğine emin misin? İşlem geri alınamaz. İstersen daha sonra tekrar teklif gönderebilirsin.", to: "{t('proposals.withdrawConfirm')}" },
  { from: "İptal", to: "{t('proposals.cancel')}" },
  { from: "{loading ? 'Çekiliyor...' : 'Evet, Geri Çek'}", to: "{loading ? t('proposals.withdrawing') : t('proposals.yesWithdraw')}" }
]);

// 5. ThemeToggle.tsx
replaceInFile(path.join(basePath, 'src/components/theme/ThemeToggle.tsx'), [
  {
    from: "import { Button } from '@/components/ui/button'",
    to: "import { Button } from '@/components/ui/button'\nimport { useTranslation } from '@/components/providers/I18nProvider'"
  },
  {
    from: "export function ThemeToggle() {",
    to: "export function ThemeToggle() {\n  const { t } = useTranslation()"
  },
  { from: 'title="Temayı Değiştir"', to: 'title={t("theme.toggle")}' }
]);

// 6. search/page.tsx
replaceInFile(path.join(basePath, 'src/app/[locale]/search/page.tsx'), [
  { from: "Yönlendiriliyorsunuz, lütfen bekleyin...", to: "{t('search.redirecting')}" },
  { from: ">Yükleniyor...<", to: ">{t('search.loading')}<" }
]);

// 7. settings/page.tsx
replaceInFile(path.join(basePath, 'src/app/[locale]/(shared)/settings/page.tsx'), [
  { from: "Referans Fotoğrafları / Portfolyo Galeri", to: "{t('settings.portfolioGallery')}" },
  { from: "Portfolyo Yönetimi Taşındı", to: "{t('settings.portfolioMovedTitle')}" },
  { from: "Artık çalışmalarınızı daha detaylı (açıklamalı) bir şekilde yükleyebilir ve yönetebilirsiniz.", to: "{t('settings.portfolioMovedDesc')}" },
  { from: "Belge Doğrulama Merkezi (Verification Vault)", to: "{t('settings.verificationVault')}" },
  { from: "Güvenilir usta rozeti almak için ticari belgelerinizi veya kimliğinizi yükleyin. Yüklediğiniz belgeler tamamen gizli tutulur ve yalnızca yöneticiler tarafından görülebilir.", to: "{t('settings.verificationDesc')}" },
  { from: "{type === 'ID' ? 'Kimlik / Pasaport' : type === 'INSURANCE' ? 'Sigorta Poliçesi' : `${type} Belgesi`}", to: "{type === 'ID' ? t('settings.docIdentity') : type === 'INSURANCE' ? t('settings.docInsurance') : t('settings.docOther')}" },
  { from: "{existingDoc.status === 'PENDING' ? 'İnceleniyor' : existingDoc.status === 'APPROVED' ? 'Onaylandı' : 'Reddedildi'}", to: "{existingDoc.status === 'PENDING' ? t('settings.statusPending') : existingDoc.status === 'APPROVED' ? t('settings.statusApproved') : t('settings.statusRejected')}" },
  { from: "Belge sisteme yüklendi.", to: "{t('settings.docUploaded')}" },
  { from: "Yeni Dosya Yükle", to: "{t('settings.uploadNewDoc')}" },
  { from: "{uploading ? 'Yükleniyor...' : 'Dosya Seç ve Yükle'}", to: "{uploading ? t('settings.uploading') : t('settings.chooseAndUpload')}" },
  { from: ">Değişiklikleri Kaydet<", to: ">{t('settings.saveChanges')}<" }
]);

console.log('Finished replacing turkish strings in TSX files');
