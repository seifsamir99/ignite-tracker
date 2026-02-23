'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Calendar, BarChart3, Settings, Flame } from 'lucide-react'

const navItems = [
  { href: '/', label: 'Today', icon: Home },
  { href: '/history', label: 'History', icon: Calendar },
  { href: '/stats', label: 'Stats', icon: BarChart3 },
  { href: '/settings', label: 'Settings', icon: Settings },
]

export function Navigation() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 md:static md:border-t-0 md:border-r md:h-screen md:w-64">
      {/* Logo - visible on desktop */}
      <div className="hidden md:flex items-center gap-3 p-6 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-red-600">
          <Flame className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="font-bold text-zinc-900 dark:text-zinc-100">Ignite Tracker</h1>
          <p className="text-xs text-zinc-500">Stay consistent</p>
        </div>
      </div>

      {/* Nav items */}
      <div className="flex justify-around md:flex-col md:justify-start md:p-4 md:gap-2">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href

          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors md:w-full ${
                isActive
                  ? 'text-orange-600 bg-orange-50 dark:text-orange-400 dark:bg-orange-950'
                  : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="hidden md:inline font-medium">{label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
