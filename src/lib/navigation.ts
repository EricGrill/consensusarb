// Site navigation, shared by the sidebar and the sitemap.
import {
  LayoutDashboard,
  Radio,
  Target,
  Wallet,
  Settings
} from 'lucide-react'

export const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Events', href: '/events', icon: Radio },
  { name: 'Alpha Scanner', href: '/scanner', icon: Target },
  { name: 'Portfolio', href: '/portfolio', icon: Wallet },
  { name: 'Settings', href: '/settings', icon: Settings }
]

