'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Zap, LayoutDashboard, ClipboardList, Menu, X } from 'lucide-react'

const links = [
  { href: '/dashboard', label: 'Optimise', icon: Zap },
  { href: '/tracker', label: 'Tracker', icon: ClipboardList },
]

export default function Navbar() {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!menuOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [menuOpen])

  return (
    <nav
      className="no-print sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/70"
      aria-label="Main navigation"
    >
      <div className="container max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3 min-w-0">
        <Link
          href="/"
          className="flex items-center gap-2 group min-w-0 shrink"
          aria-label="ATS Elite home"
        >
          <div className="w-8 h-8 shrink-0 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg group-hover:shadow-violet-500/25 transition-shadow">
            <LayoutDashboard className="w-4 h-4 text-white" aria-hidden />
          </div>
          <span className="font-bold text-foreground truncate">
            ATS <span className="text-gradient">Elite</span>
          </span>
          <span className="hidden sm:inline-flex text-xs text-muted-foreground border border-border px-1.5 py-0.5 rounded-full shrink-0">
            AI
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-1 shrink-0">
          {links.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                pathname === href || pathname.startsWith(href + '/')
                  ? 'bg-primary/15 text-primary'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
              )}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden />
              {label}
            </Link>
          ))}
        </div>

        <button
          type="button"
          className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-secondary text-foreground hover:bg-secondary/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring shrink-0"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-menu"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMenuOpen(o => !o)}
        >
          {menuOpen ? <X className="w-5 h-5" aria-hidden /> : <Menu className="w-5 h-5" aria-hidden />}
        </button>
      </div>

      {menuOpen && (
        <>
          <button
            type="button"
            className="md:hidden fixed inset-0 top-14 sm:top-16 z-40 bg-background/80 backdrop-blur-sm"
            aria-hidden
            tabIndex={-1}
            onClick={() => setMenuOpen(false)}
          />
          <div
            id="mobile-nav-menu"
            className="md:hidden absolute left-0 right-0 top-full z-50 border-b border-border bg-background/95 backdrop-blur-md shadow-lg px-4 py-3 flex flex-col gap-1"
            role="navigation"
            aria-label="Mobile menu"
          >
            {links.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  'flex items-center gap-2 px-3 py-3 rounded-lg text-sm font-medium transition-colors',
                  pathname === href || pathname.startsWith(href + '/')
                    ? 'bg-primary/15 text-primary'
                    : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
                )}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden />
                {label}
              </Link>
            ))}
          </div>
        </>
      )}
    </nav>
  )
}
