import { useEffect, useRef, useState } from 'react'
import {
  ArrowDownRight,
  Check,
  Copy,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Sparkles,
  Terminal,
} from 'lucide-react'
import type { ProfileConfig } from '../types/portfolio'
import { Reveal } from './Reveal'
import { CardReveal } from './CardReveal'
import { SpotlightCard } from './SpotlightCard'
import { AnimatedCounter } from './AnimatedCounter'
import { Magnetic } from './Magnetic'

interface HeroProps {
  profile: ProfileConfig
  onCopyEmail: () => void
  copied: boolean
  ready?: boolean
}

function useLocalClock(timezone: string) {
  const [time, setTime] = useState('')

  useEffect(() => {
    const update = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
          timeZone: timezone,
        }).format(new Date())
        setTime(formatted)
      } catch {
        setTime('')
      }
    }
    update()
    const timer = window.setInterval(update, 30_000)
    return () => window.clearInterval(timer)
  }, [timezone])

  return time
}

export function Hero({ profile, onCopyEmail, copied, ready = true }: HeroProps) {
  const localTime = useLocalClock(profile.timezone)
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced || window.innerWidth < 1024) return

    let raf = 0
    const update = () => {
      const el = contentRef.current
      if (!el) return
      const y = window.scrollY
      const maxFade = 580
      const ratio = Math.min(1, Math.max(0, y / maxFade))
      el.style.transform = `translate3d(0, ${(y * 0.14).toFixed(1)}px, 0) scale(${(1 - ratio * 0.04).toFixed(3)})`
      el.style.opacity = `${(1 - ratio * 0.72).toFixed(3)}`
    }
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <section id="top" className="relative overflow-x-clip pt-28 pb-16 sm:pt-36 sm:pb-24">
      <div
        ref={contentRef}
        className="mx-auto max-w-6xl px-5  sm:px-8"
      >
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left column: Primary intro */}
          <div className="lg:col-span-7">
            <Reveal variant="blur">
              {profile.availability.active && (
                <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-red-900/20 bg-red-900/[0.07] px-3.5 py-1.5 text-xs font-medium text-[#e5e0dc]">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#e5e0dc] opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#e5e0dc]" />
                  </span>
                  <span>{profile.availability.label}</span>
                </div>
              )}

              <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-[#7a746f]">
                {profile.name} · {profile.role}
              </p>

              <h1 className="text-4xl font-semibold tracking-tight text-[#f5f2f0] sm:text-5xl lg:text-[3.4rem] lg:leading-[1.08]">
                {profile.headline}
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#a19b96] sm:text-lg">
                {profile.summary}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Magnetic strength={0.22}>
                  <a
                    href="#projects"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#e5e0dc] px-5 py-2.5 text-sm font-medium text-[#111010] transition-all hover:bg-[#ece8e4] hover:shadow-[0_0_28px_rgba(255,255,255,0.22)]"
                  >
                    <span>View selected work</span>
                    <ArrowDownRight className="h-4 w-4" />
                  </a>
                </Magnetic>

                <Magnetic strength={0.18}>
                  <a
                    href={profile.socials.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-[#e5e0dc] transition-all hover:border-white/20 hover:bg-[#ece8e4]/[0.07]"
                  >
                    <Github className="h-4 w-4" />
                    <span>GitHub</span>
                  </a>
                </Magnetic>

                <button
                  type="button"
                  onClick={onCopyEmail}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-transparent px-4 py-2.5 font-mono text-xs text-[#a19b96] transition-all hover:border-[#e5e0dc]/35 hover:text-[#e5e0dc] cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#e5e0dc]" />
                      <span className="text-[#e5e0dc]">Copied {profile.socials.email}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>{profile.socials.email}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="mt-8 flex items-center gap-4 text-[#7a746f]">
                <a
                  href={profile.socials.github}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub profile"
                  className="transition-colors hover:text-[#e5e0dc]"
                >
                  <Github className="h-4.5 w-4.5" />
                </a>
                <a
                  href={profile.socials.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn profile"
                  className="transition-colors hover:text-[#e5e0dc]"
                >
                  <Linkedin className="h-4.5 w-4.5" />
                </a>
                <a
                  href={`mailto:${profile.socials.email}`}
                  aria-label="Send email"
                  className="transition-colors hover:text-[#e5e0dc]"
                >
                  <Mail className="h-4.5 w-4.5" />
                </a>
                <span className="h-3.5 w-px bg-white/10" />
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#7a746f]">
                  <MapPin className="h-3.5 w-3.5" />
                  {profile.location}
                  {localTime && <span className="text-[#57524e]">· {localTime}</span>}
                </span>
              </div>
            </Reveal>
          </div>

          {/* Right column: Minimal developer snapshot card */}
          <div className="lg:col-span-5">
            <CardReveal delay={180} variant="tilt-right" ready={ready}>
              <SpotlightCard
                tilt
                className="beam-border rounded-2xl border p-6"
              >
                {/* Soft top highlight hairline */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#e5e0dc]/45 to-transparent" />

                <div className="flex items-center justify-between border-b border-white/[0.06] pb-4">
                  <div className="flex items-center gap-2 font-mono text-xs text-[#a19b96]">
                    <Terminal className="h-3.5 w-3.5 text-[#e5e0dc]" />
                    <span>developer.snapshot</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#382826]" />
                    <span className="h-2 w-2 rounded-full bg-[#382826]" />
                    <span className="h-2 w-2 rounded-full bg-[#e5e0dc]/80 shadow-[0_0_8px_rgba(185, 49, 38,0.7)]" />
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  {profile.metrics.map((metric) => (
                    <div
                      key={metric.label}
                      className="rounded-xl border border-white/[0.06] bg-black/30 p-3.5 transition-colors hover:border-white/[0.14]"
                    >
                      <div className="font-mono text-xl font-semibold tracking-tight text-[#f5f2f0]">
                        <AnimatedCounter text={metric.value} duration={1300} />
                      </div>
                      <div className="mt-1 text-xs text-[#7a746f]">{metric.label}</div>
                    </div>
                  ))}
                </div>

                <div className="mt-5 rounded-xl border border-white/[0.06] bg-black/30 p-4">
                  <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#7a746f]">
                    <Sparkles className="h-3 w-3 text-[#e5e0dc]" />
                    <span>Currently exploring</span>
                  </div>
                  <p className="mt-1.5 text-sm font-medium text-[#e5e0dc]">
                    {profile.currentFocus}
                  </p>
                </div>

                <div className="mt-5 space-y-2.5 text-xs leading-relaxed text-[#a19b96]">
                  {profile.about.map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
              </SpotlightCard>
            </CardReveal>
          </div>
        </div>
      </div>
    </section>
  )
}
