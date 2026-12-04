'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Activity } from 'lucide-react'
import { navigation } from '@/lib/navigation'

const mainNavigation = navigation.filter((item) => item.href !== '/settings')
const settingsItem = navigation.find((item) => item.href === '/settings')!

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2">
      <Activity className="h-8 w-8 text-[var(--primary)]" aria-hidden="true" />
      <div>
        <p className="text-lg font-bold text-white">Consensusarb</p>
        <p className="text-xs text-[var(--sidebar-text)]">Belief Arbitrage</p>
      </div>
    </Link>
  )
}

export function Sidebar() {
  const pathname = usePathname()

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 bg-[var(--sidebar)] md:block">
        <div className="flex h-full flex-col">
          <div className="flex h-16 items-center px-6 border-b border-white/10">
            <Logo />
          </div>

          <nav aria-label="Main" className="flex-1 px-3 py-4 space-y-1">
            {mainNavigation.map((item) => (
              <NavLink key={item.href} item={item} active={pathname === item.href} />
            ))}
          </nav>

          <div className="px-3 py-4 border-t border-white/10">
            <NavLink item={settingsItem} active={pathname === settingsItem.href} />
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 bg-[var(--sidebar)] md:hidden">
        <div className="flex h-14 items-center px-4">
          <Logo />
        </div>
        <nav aria-label="Main" className="flex flex-wrap gap-1 px-2 pb-2">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={pathname === item.href ? 'page' : undefined}
              className={cn(
                'inline-flex min-h-11 items-center whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium',
                pathname === item.href
                  ? 'bg-[var(--primary)] text-white'
                  : 'text-[var(--sidebar-text)] hover:bg-white/5 hover:text-white'
              )}
            >
              {item.name}
            </Link>
          ))}
        </nav>
      </div>
    </>
  )
}

function NavLink({
  item,
  active
}: {
  item: (typeof navigation)[number]
  active: boolean
}) {
  return (
    <Link
      href={item.href}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
        active
          ? 'bg-[var(--primary)] text-white'
          : 'text-[var(--sidebar-text)] hover:bg-white/5 hover:text-white'
      )}
    >
      <item.icon className="h-5 w-5" aria-hidden="true" />
      {item.name}
    </Link>
  )
}
