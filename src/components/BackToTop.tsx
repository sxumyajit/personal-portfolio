import { useEffect, useRef } from 'react'
import { ArrowUp } from 'lucide-react'

export function BackToTop() {
  const btnRef = useRef<HTMLButtonElement>(null)
  const circleRef = useRef<SVGCircleElement>(null)

  useEffect(() => {
    const radius = 20
    const circumference = 2 * Math.PI * radius
    let raf = 0

    const update = () => {
      const y = window.scrollY
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      const pct = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0
      const visible = y > 460

      if (circleRef.current) {
        circleRef.current.style.strokeDashoffset = `${(circumference * (1 - pct)).toFixed(2)}`
      }
      if (btnRef.current) {
        btnRef.current.style.opacity = visible ? '1' : '0'
        btnRef.current.style.transform = visible ? 'translate3d(0,0,0)' : 'translate3d(0,14px,0)'
        btnRef.current.style.pointerEvents = visible ? 'auto' : 'none'
      }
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

  const radius = 20
  const circumference = 2 * Math.PI * radius

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Scroll back to top"
      style={{ opacity: 0, pointerEvents: 'none', transform: 'translate3d(0,14px,0)' }}
      className="group fixed right-5 bottom-6 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#171414]/95 text-[#c7c1bc] shadow-lg transition-[opacity,transform,color] duration-300 hover:text-[#e5e0dc] cursor-pointer"
    >
      <svg
        viewBox="0 0 48 48"
        className="absolute inset-0 h-full w-full -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx="24"
          cy="24"
          r={radius}
          fill="none"
          stroke="rgba(148,163,184,0.15)"
          strokeWidth="2"
        />
        <circle
          ref={circleRef}
          cx="24"
          cy="24"
          r={radius}
          fill="none"
          stroke="url(#backToTopGrad)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference}
        />
        <defs>
          <linearGradient id="backToTopGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#c83c2e" />
            <stop offset="100%" stopColor="#f5f2f0" />
          </linearGradient>
        </defs>
      </svg>
      <ArrowUp className="relative z-10 h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5" />
    </button>
  )
}
