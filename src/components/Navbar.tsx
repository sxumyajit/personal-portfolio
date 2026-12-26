import { useEffect, useState } from 'react'
import { Check, Copy, Menu, X } from 'lucide-react'
import type { ProfileConfig } from '../types/portfolio'

interface NavbarProps {
  profile: ProfileConfig
  onCopyEmail: () => void
  copied: boolean
}

const NAV_ITEMS = [
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Journey' },
  { id: 'github', label: 'GitHub' },
  { id: 'contact', label: 'Contact' },
]

export function Navbar({ profile, onCopyEmail, copied }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [activeId, setActiveId] = useState<string>('')

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24)
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => el !== null,
    )
    if (sections.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id)
        }
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: [0.1, 0.4, 0.7] },
    )

    sections.forEach((sec) => observer.observe(sec))
    return () => observer.disconnect()
  }, [])

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-300 ${
        scrolled
          ? 'border-b border-white/[0.08] bg-[#111010]/95'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8"
      >
        <a
          href="#top"
          className="group flex items-center gap-2.5 text-sm font-medium text-[#ece8e4] transition-colors hover:text-[#f5f2f0]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] font-mono text-xs font-semibold tracking-tight text-[#e5e0dc] transition-all group-hover:border-[#e5e0dc]/40 group-hover:bg-red-900/10">
            {profile.monogram}
          </span>
          <span className="hidden sm:inline tracking-tight">{profile.name}</span>
        </a>

        <div className="hidden md:flex items-center gap-1 rounded-full border border-white/[0.07] bg-white/[0.02] p-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-white/10 text-[#f5f2f0]'
                    : 'text-[#a19b96] hover:bg-[#ece8e4]/[0.05] hover:text-[#e5e0dc]'
                }`}
              >
                {item.label}
              </a>
            )
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCopyEmail}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 font-mono text-xs text-[#c7c1bc] transition-all hover:border-[#e5e0dc]/40 hover:bg-red-900/10 hover:text-[#ece8e4] cursor-pointer"
            aria-label="Copy email address"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#e5e0dc]" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Email</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-[#c7c1bc] md:hidden cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="border-t border-white/[0.08] bg-[#111010]/96 md:hidden">
          <div className="mx-auto flex max-w-6xl flex-col gap-1 px-5 py-4">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#c7c1bc] transition-colors hover:bg-[#ece8e4]/[0.05] hover:text-[#f5f2f0]"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                onCopyEmail()
                setMobileOpen(false)
              }}
              className="mt-2 flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2.5 font-mono text-xs text-[#e5e0dc] cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#e5e0dc]" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Email copied!' : profile.socials.email}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
