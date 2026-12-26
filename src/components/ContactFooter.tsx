import { ArrowUpRight, Check, Copy, Github, Linkedin, Mail, RotateCcw } from 'lucide-react'
import type { ProfileConfig } from '../types/portfolio'
import { CardReveal } from './CardReveal'
import { SpotlightCard } from './SpotlightCard'
import { ScrambleText } from './ScrambleText'
import { Magnetic } from './Magnetic'

interface ContactFooterProps {
  profile: ProfileConfig
  onCopyEmail: () => void
  copied: boolean
  onReplayIntro: () => void
}

export function ContactFooter({
  profile,
  onCopyEmail,
  copied,
  onReplayIntro,
}: ContactFooterProps) {
  const year = new Date().getFullYear()

  return (
    <footer
      id="contact"
      className="relative overflow-x-clip border-t border-white/6 pt-20 pb-12 sm:pt-24"
    >
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <span aria-hidden="true" className="section-watermark hidden sm:block">
          05
        </span>

        <CardReveal variant="rise" delay={60}>
          <SpotlightCard className="beam-border rounded-3xl border p-8 sm:p-12">
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(50% 60% at 50% 0%, rgba(185, 49, 38, 0.2), rgba(226, 232, 240, 0.05) 55%, transparent 80%)',
              }}
            />

            <div className="relative max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#e5e0dc]">
                05 / Get In Touch
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#f5f2f0] sm:text-4xl">
                <ScrambleText text="Let's build something thoughtful together." />
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#a19b96] sm:text-base">
                Whether you&apos;re hiring for a senior engineering role, exploring a technical
                collaboration, or just want to trade notes on systems design, my inbox is open.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Magnetic strength={0.22}>
                  <a
                    href={`mailto:${profile.socials.email}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#e5e0dc] px-5 py-2.5 text-sm font-medium text-[#111010] transition-all hover:bg-[#ece8e4] hover:shadow-[0_0_28px_rgba(255,255,255,0.22)]"
                  >
                    <Mail className="h-4 w-4" />
                    <span>Send an email</span>
                  </a>
                </Magnetic>

                <button
                  type="button"
                  onClick={onCopyEmail}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-black/40 px-4 py-2.5 font-mono text-xs text-[#e5e0dc] transition-all hover:border-[#e5e0dc]/40 hover:text-[#e5e0dc] cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#e5e0dc]" />
                      <span className="text-[#e5e0dc]">Copied to clipboard</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>{profile.socials.email}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-5 text-sm text-[#a19b96]">
                <a
                  href={profile.socials.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-[#f5f2f0]"
                >
                  <Github className="h-4 w-4" />
                  <span>GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#57524e]" />
                </a>
                <a
                  href={profile.socials.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-[#f5f2f0]"
                >
                  <Linkedin className="h-4 w-4" />
                  <span>LinkedIn</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#57524e]" />
                </a>
                {profile.socials.twitter && (
                  <a
                    href={profile.socials.twitter}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-[#f5f2f0]"
                  >
                    <span>X / Twitter</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#57524e]" />
                  </a>
                )}
              </div>
            </div>
          </SpotlightCard>
        </CardReveal>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/6 pt-6 font-mono text-[11px] text-[#7a746f] sm:flex-row">
          <p>
            © {year} {profile.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'instant' })
                onReplayIntro()
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/8 bg-white/3 px-2.5 py-1 text-[#a19b96] transition-colors hover:border-[#e5e0dc]/35 hover:text-[#e5e0dc] cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Replay intro</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}
