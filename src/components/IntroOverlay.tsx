import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import type { ProfileConfig } from '../types/portfolio'

interface IntroOverlayProps {
  profile: ProfileConfig
  onExitStart?: () => void
  onComplete: () => void
}

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+/<>|=_'

const BOOT_CHECKS = [
  { id: 'core', label: 'runtime.bundle', doneAt: 0.28 },
  { id: 'work', label: 'case_studies.idx', doneAt: 0.56 },
  { id: 'git', label: 'github.heatmap', doneAt: 0.84 },
]

export function IntroOverlay({ profile, onExitStart, onComplete }: IntroOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const finishedRef = useRef(false)
  const seamTimerRef = useRef<number | null>(null)
  const exitTimerRef = useRef<number | null>(null)

  const targetName = profile.name.toUpperCase()
  const commandText = `> boot --profile ${profile.name.toLowerCase().replace(/\s+/g, '-')}`

  const [progress, setProgress] = useState(0)
  const [typedCmd, setTypedCmd] = useState('')
  const [decodedName, setDecodedName] = useState(() =>
    targetName.replace(/\S/g, '·'),
  )
  const [phase, setPhase] = useState<'boot' | 'decode' | 'seam' | 'split'>('boot')

  const triggerSplit = useCallback(() => {
    if (finishedRef.current) return
    finishedRef.current = true
    setProgress(100)
    setTypedCmd(commandText)
    setDecodedName(targetName)
    setPhase('seam')

    seamTimerRef.current = window.setTimeout(() => {
      setPhase('split')
      onExitStart?.()
      exitTimerRef.current = window.setTimeout(() => {
        onComplete()
      }, 780)
    }, 240)
  }, [commandText, onComplete, onExitStart, targetName])

  // Subtle ambient constellation canvas inside the intro
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    let width = (canvas.width = window.innerWidth)
    let height = (canvas.height = window.innerHeight)
    const onResize = () => {
      width = canvas.width = window.innerWidth
      height = canvas.height = window.innerHeight
    }
    window.addEventListener('resize', onResize)

    const count = Math.min(44, Math.floor((width * height) / 28000))
    const nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      r: Math.random() * 1.4 + 0.6,
    }))

    let raf = 0
    const render = () => {
      ctx.clearRect(0, 0, width, height)
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i]
        a.x += a.vx
        a.y += a.vy
        if (a.x < 0 || a.x > width) a.vx *= -1
        if (a.y < 0 || a.y > height) a.vy *= -1

        ctx.beginPath()
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(185, 49, 38, 0.35)'
        ctx.fill()

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j]
          const dx = a.x - b.x
          const dy = a.y - b.y
          const dist = Math.hypot(dx, dy)
          if (dist < 130) {
            const alpha = (1 - dist / 130) * 0.14
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.strokeStyle = `rgba(185, 49, 38, ${alpha})`
            ctx.lineWidth = 0.7
            ctx.stroke()
          }
        }
      }
      raf = requestAnimationFrame(render)
    }

    raf = requestAnimationFrame(render)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  // Main choreographed timeline
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) {
      onComplete()
      return
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const start = performance.now()
    const totalBootMs = 2050
    let raf = 0

    const frame = (now: number) => {
      if (finishedRef.current) return
      const elapsed = now - start
      const t = Math.min(1, elapsed / totalBootMs)

      // Type command during first 0.75s
      const typeT = Math.min(1, elapsed / 720)
      const charsShown = Math.floor(typeT * commandText.length)
      setTypedCmd(commandText.slice(0, charsShown))

      // Smooth eased progress bar
      const eased = 1 - Math.pow(1 - t, 2.4)
      setProgress(Math.round(eased * 100))

      // Trigger decode phase cleanly
      if (elapsed >= 640 && elapsed < totalBootMs) {
        setPhase('decode')
        const decodeT = Math.min(1, (elapsed - 640) / 1180)
        const lockedCount = Math.floor(decodeT * targetName.length)

        let next = ''
        for (let i = 0; i < targetName.length; i++) {
          const ch = targetName[i]
          if (ch === ' ') {
            next += ' '
          } else if (i < lockedCount) {
            next += ch
          } else if (i < lockedCount + 4) {
            next += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)]
          } else {
            next += '·'
          }
        }
        setDecodedName(next)
      }

      if (t >= 1) {
        setDecodedName(targetName)
        return
      }

      raf = requestAnimationFrame(frame)
    }

    raf = requestAnimationFrame(frame)

    const splitTimer = window.setTimeout(() => {
      triggerSplit()
    }, 2350)

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        triggerSplit()
      }
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(splitTimer)
      if (seamTimerRef.current !== null) window.clearTimeout(seamTimerRef.current)
      if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current)
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [commandText, onComplete, targetName, triggerSplit])

  const isSplitting = phase === 'split'
  const showSeam = phase === 'seam' || phase === 'split'
  const showDecode = phase === 'decode' || phase === 'seam' || phase === 'split'
  const totalSegments = 20
  const filledSegments = Math.round((progress / 100) * totalSegments)

  const renderSharedContent = () => (
    <div className="relative flex h-full w-full flex-col items-center justify-center px-6">
      {/* Rotating ultra-subtle orbital rings */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#e5e0dc]/[0.06] sm:h-[38rem] sm:w-[38rem]" />
      <div className="intro-ring-spin pointer-events-none absolute top-1/2 left-1/2 h-[22rem] w-[22rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[#e5e0dc]/[0.11] sm:h-[26rem] sm:w-[26rem]" />
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(185, 49, 38, 0.2) 0%, rgba(226, 232, 240, 0.06) 45%, transparent 72%)',
        }}
      />

      {/* Center cinematic lockup */}
      <div className="relative z-10 flex w-full max-w-2xl flex-col items-center text-center">
        {/* Live typed terminal command */}
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-black/50 px-4 py-1.5 font-mono text-[11px] text-[#c7c1bc] backdrop-blur-md sm:text-xs">
          <span className="h-2 w-2 rounded-full bg-[#e5e0dc] shadow-[0_0_8px_rgba(185, 49, 38,0.9)]" />
          <span className="whitespace-pre">{typedCmd || '> '}</span>
          <span className="inline-block h-3.5 w-2 animate-pulse bg-[#e5e0dc] align-middle" />
        </div>

        {/* Decoded display wordmark with laser scan sweep */}
        <div className="relative inline-block overflow-hidden py-1">
          <div
            aria-label={profile.name}
            className={`font-mono text-3xl font-bold tracking-[0.18em] text-[#f5f2f0] transition-all duration-300 sm:text-5xl md:text-6xl ${
              showDecode ? 'opacity-100 scale-100' : 'opacity-40 scale-[0.98]'
            }`}
          >
            {decodedName.split('').map((ch, i) => {
              const locked =
                showDecode &&
                ch === targetName[i] &&
                ch !== ' '
              return (
                <span
                  key={i}
                  className={
                    locked
                      ? 'text-[#f5f2f0] drop-shadow-[0_0_24px_rgba(185, 49, 38,0.28)]'
                      : 'text-[#e5e0dc]/75'
                  }
                >
                  {ch}
                </span>
              )
            })}
          </div>
          {showDecode && !isSplitting && (
            <div className="intro-scanline pointer-events-none absolute inset-y-0 w-16 bg-gradient-to-r from-transparent via-[#e5e0dc]/35 to-transparent" />
          )}
        </div>

        {/* Monogram + Role subtitle */}
        <div
          className={`mt-4 flex flex-wrap items-center justify-center gap-2.5 transition-all duration-500 ${
            showDecode ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
          }`}
        >
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-[#e5e0dc]/40 bg-red-900/15 font-mono text-[10px] font-semibold text-[#e5e0dc]">
            {profile.monogram}
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#a19b96] sm:text-xs">
            {profile.role}
          </span>
        </div>

        {/* Segmented energy bar + telemetry checks */}
        <div className="mt-10 w-full max-w-sm">
          <div className="flex items-center justify-between gap-[3px]">
            {Array.from({ length: totalSegments }).map((_, idx) => {
              const lit = idx < filledSegments
              return (
                <span
                  key={idx}
                  className={`h-2 flex-1 rounded-[2px] transition-all duration-150 ${
                    lit
                      ? idx === filledSegments - 1
                        ? 'bg-[#ece8e4] shadow-[0_0_10px_rgba(226, 232, 240,0.9)]'
                        : 'bg-[#e5e0dc]/85'
                      : 'bg-white/[0.08]'
                  }`}
                />
              )
            })}
          </div>

          <div className="mt-3.5 flex items-center justify-between font-mono text-[10px] sm:text-[11px]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[#7a746f]">
              {BOOT_CHECKS.map((chk) => {
                const done = progress / 100 >= chk.doneAt
                return (
                  <span key={chk.id} className={done ? 'text-[#e5e0dc]' : 'text-[#57524e]'}>
                    {done ? '✓' : '·'} {chk.label}
                  </span>
                )
              })}
            </div>
            <span className="tabular-nums font-semibold text-[#e5e0dc]">
              {String(progress).padStart(3, '0')}%
            </span>
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <div
      role="dialog"
      aria-label={`Opening intro for ${profile.name}'s portfolio`}
      className={`fixed inset-0 z-[100] overflow-hidden ${isSplitting ? 'pointer-events-none' : ''}`}
    >
      {/* Top Shutter Half */}
      <div
        className={`intro-shutter-top absolute inset-0 bg-[#0d0c0c] ${
          isSplitting ? 'intro-shutter-top-open' : ''
        }`}
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(60% 55% at 50% 50%, rgba(185, 49, 38, 0.14), rgba(226, 232, 240, 0.04) 55%, transparent 80%)',
          }}
        />
        {/* Top HUD corner markers */}
        <div className="pointer-events-none absolute top-6 left-6 hidden items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#57524e] sm:flex">
          <span className="h-3 w-3 border-t border-l border-[#e5e0dc]/50" />
          <span>SYS.BOOT // 0x2026</span>
        </div>
        <div className="pointer-events-none absolute top-6 right-6 hidden items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#57524e] sm:flex">
          <span>{profile.location}</span>
          <span className="h-3 w-3 border-t border-r border-[#e5e0dc]/50" />
        </div>
        {renderSharedContent()}
        {/* Bottom bevel lip of top shutter */}
        <div
          className={`pointer-events-none absolute inset-x-0 bottom-[50%] h-px bg-gradient-to-r from-transparent via-[#e5e0dc]/80 to-transparent transition-opacity duration-200 ${
            showSeam ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </div>

      {/* Bottom Shutter Half */}
      <div
        className={`intro-shutter-bottom absolute inset-0 bg-[#0d0c0c] ${
          isSplitting ? 'intro-shutter-bottom-open' : ''
        }`}
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(60% 55% at 50% 50%, rgba(185, 49, 38, 0.14), rgba(226, 232, 240, 0.04) 55%, transparent 80%)',
          }}
        />
        {/* Bottom HUD corner markers */}
        <div className="pointer-events-none absolute bottom-6 left-6 hidden items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#57524e] sm:flex">
          <span className="h-3 w-3 border-b border-l border-[#e5e0dc]/50" />
          <span>PORTFOLIO.READY</span>
        </div>
        <div className="pointer-events-none absolute bottom-6 right-6 hidden items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#57524e] sm:flex">
          <span>PRESS ESC / SKIP</span>
          <span className="h-3 w-3 border-b border-r border-[#e5e0dc]/50" />
        </div>
        {renderSharedContent()}
        {/* Top bevel lip of bottom shutter */}
        <div
          className={`pointer-events-none absolute inset-x-0 top-[50%] h-px bg-gradient-to-r from-transparent via-[#e5e0dc]/80 to-transparent transition-opacity duration-200 ${
            showSeam ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </div>

      {/* Full-screen constellation canvas riding above background before split */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
          isSplitting ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {/* Horizontal center laser seam right before shutters blast open */}
      <div
        className={`pointer-events-none absolute top-1/2 left-1/2 z-20 h-[2px] -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-transparent via-[#ece8e4] to-transparent shadow-[0_0_24px_rgba(185, 49, 38,0.95)] transition-all duration-240 ease-out ${
          phase === 'seam'
            ? 'w-full opacity-100'
            : phase === 'split'
              ? 'w-full opacity-0'
              : 'w-0 opacity-0'
        }`}
      />

      {/* Skip control */}
      <button
        type="button"
        onClick={triggerSplit}
        className={`group fixed bottom-7 left-1/2 z-30 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-white/[0.1] bg-black/70 px-4 py-1.5 font-mono text-[11px] text-[#a19b96] backdrop-blur-md transition-all hover:border-[#e5e0dc]/45 hover:bg-red-900/15 hover:text-[#ece8e4] cursor-pointer ${
          isSplitting ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        <span>Skip intro</span>
        <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
      </button>
    </div>
  )
}
