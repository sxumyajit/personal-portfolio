import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react'

interface SpotlightCardProps {
  children: ReactNode
  className?: string
  spotlightColor?: string
  tilt?: boolean
  corners?: boolean
}

export function SpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgba(185, 49, 38, 0.28)',
  tilt = false,
  corners = true,
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null)
  const rectRef = useRef<DOMRect | null>(null)
  const rafRef = useRef(0)
  const lastEventRef = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => () => cancelAnimationFrame(rafRef.current), [])

  const handlePointerEnter = () => {
    rectRef.current = ref.current?.getBoundingClientRect() ?? null
  }

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    lastEventRef.current = { x: e.clientX, y: e.clientY }
    if (rafRef.current) return
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0
      const el = ref.current
      const pt = lastEventRef.current
      if (!el || !pt) return
      const rect = rectRef.current ?? el.getBoundingClientRect()
      const x = pt.x - rect.left
      const y = pt.y - rect.top
      el.style.setProperty('--mx', `${x.toFixed(0)}px`)
      el.style.setProperty('--my', `${y.toFixed(0)}px`)
      if (tilt) {
        const px = x / rect.width - 0.5
        const py = y / rect.height - 0.5
        el.style.transform = `translate3d(${(px * 4).toFixed(1)}px, ${(py * 4 - 4).toFixed(1)}px, 0)`
      }
    })
  }

  const handlePointerLeave = () => {
    cancelAnimationFrame(rafRef.current)
    rafRef.current = 0
    rectRef.current = null
    lastEventRef.current = null
    const el = ref.current
    if (el && tilt) {
      el.style.transform = ''
    }
  }

  return (
    <div
      ref={ref}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ '--spotlight': spotlightColor } as React.CSSProperties}
      className={`spotlight-card ${className}`}
    >
      <div className="spotlight-glow pointer-events-none" aria-hidden="true" />
      <div className="card-sheen pointer-events-none" aria-hidden="true" />
      {corners && (
        <>
          <span className="card-corner card-corner-tl" aria-hidden="true" />
          <span className="card-corner card-corner-tr" aria-hidden="true" />
          <span className="card-corner card-corner-bl" aria-hidden="true" />
          <span className="card-corner card-corner-br" aria-hidden="true" />
        </>
      )}
      <div className="relative z-10 h-full">{children}</div>
    </div>
  )
}
