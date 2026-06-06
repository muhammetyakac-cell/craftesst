import { LayoutDashboard, ListTodo, Wallet, User, Wrench, Users, Coins, FolderTree, MessageSquare } from 'lucide-react'

export const ROLE_LINKS = {
  CUSTOMER: [
    { href: '/jobs', label: 'sidebar.customerLinks.jobs', icon: ListTodo },
    { href: '/jobs/new', label: 'sidebar.customerLinks.wizard', icon: Wrench },
    { href: '/customer-profile', label: 'sidebar.customerLinks.profile', icon: User },
  ],
  PROFESSIONAL: [
    { href: '/feed', label: 'sidebar.proLinks.feed', icon: LayoutDashboard },
    { href: '/proposals', label: 'sidebar.proLinks.proposals', icon: ListTodo },
    { href: '/wallet', label: 'sidebar.proLinks.wallet', icon: Wallet },
    { href: '/pro-profile', label: 'sidebar.proLinks.profile', icon: User },
  ],
  ADMIN: [
    { href: '/admin', label: 'admin.nav.summary', fallback: 'Özet', icon: LayoutDashboard, exact: true },
    { href: '/admin/professionals', label: 'admin.nav.professionals', fallback: 'Ustalar', icon: Users },
    { href: '/admin/jobs', label: 'admin.nav.jobs', fallback: 'İşler', icon: Wrench },
    { href: '/admin/tokens', label: 'admin.nav.tokens', fallback: 'Token', icon: Coins },
  ],
  ADMIN_MORE: [
    { href: '/admin/categories', label: 'admin.nav.categories', fallback: 'Kategoriler', icon: FolderTree },
    { href: '/admin/reviews', label: 'admin.nav.reviews', fallback: 'Yorumlar', icon: MessageSquare },
  ]
} as const
