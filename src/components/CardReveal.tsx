import { useEffect, useRef, useState, type ReactNode } from 'react'

type CardRevealVariant = 'rise' | 'tilt-left' | 'tilt-right' | 'slide-right' | 'pop'

interface CardRevealProps {
  children: ReactNode
  delay?: number
  variant?: CardRevealVariant
  className?: string
  /** Optional gate (e.g. wait until intro curtain finishes before animating in) */
  ready?: boolean
}

export function CardReveal({
  children,
  delay = 0,
  variant = 'rise',
  className = '',
  ready = true,
}: CardRevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) {
      setInView(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true)
            observer.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -30px 0px' },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const shown = inView && ready

  return (
    <div
      ref={ref}
      style={{ transitionDelay: shown ? `${delay}ms` : '0ms' }}
      className={`card-reveal card-reveal-${variant} ${shown ? 'is-shown' : ''} ${className}`}
    >
      {children}
    </div>
  )
}
