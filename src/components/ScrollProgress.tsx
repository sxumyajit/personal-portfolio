import { useEffect, useRef, useState } from 'react'

const SECTIONS = [
  { id: 'top', code: '00', label: 'Intro' },
  { id: 'projects', code: '01', label: 'Projects' },
  { id: 'skills', code: '02', label: 'Skills' },
  { id: 'experience', code: '03', label: 'Experience' },
  { id: 'github', code: '04', label: 'GitHub' },
  { id: 'contact', code: '05', label: 'Contact' },
]

export function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null)
  const pctRef = useRef<HTMLDivElement>(null)
  const [activeId, setActiveId] = useState('top')
  const activeIdRef = useRef('top')

  useEffect(() => {
    let raf = 0
    const update = () => {
      const scrollTop = window.scrollY
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      const pct = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0

      // Direct DOM updates — zero React re-renders during scroll!
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${pct.toFixed(4)})`
      }
      if (pctRef.current) {
        pctRef.current.textContent = `${String(Math.round(pct * 100)).padStart(2, '0')}%`
      }

      const focusY = scrollTop + window.innerHeight * 0.36
      let current = 'top'
      for (const sec of SECTIONS) {
        const el = document.getElementById(sec.id)
        if (el && el.offsetTop <= focusY) {
          current = sec.id
        }
      }
      if (pct > 0.96) current = 'contact'

      if (current !== activeIdRef.current) {
        activeIdRef.current = current
        setActiveId(current)
      }
    }

    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <>
      {/* Top glowing scroll progress laser */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 right-0 z-50 h-[2px] bg-white/[0.04]"
      >
        <div
          ref={barRef}
          className="h-full origin-left bg-gradient-to-r from-[#8a241b] via-[#c83c2e] to-[#e5e0dc]"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* Right-edge floating chapter rail (desktop XL+) */}
      <aside
        aria-label="Section progress navigation"
        className="fixed top-1/2 right-5 z-30 hidden -translate-y-1/2 flex-col items-end gap-3 xl:flex"
      >
        {SECTIONS.map((sec) => {
          const active = activeId === sec.id
          return (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              className="group flex items-center gap-2.5"
              aria-label={`Jump to ${sec.label}`}
            >
              <span
                className={`font-mono text-[10px] uppercase tracking-widest transition-all duration-300 ${
                  active
                    ? 'translate-x-0 text-[#e5e0dc] opacity-100'
                    : 'translate-x-1 text-[#7a746f] opacity-0 group-hover:translate-x-0 group-hover:opacity-100'
                }`}
              >
                {sec.label}
              </span>
              <span
                className={`block rounded-full transition-all duration-300 ${
                  active
                    ? 'h-5 w-1.5 bg-gradient-to-b from-[#b93126] to-[#e5e0dc]'
                    : 'h-1.5 w-1.5 bg-[#4a322f] group-hover:bg-[#e5e0dc]'
                }`}
              />
            </a>
          )
        })}

        <div ref={pctRef} className="mt-2 font-mono text-[10px] tabular-nums text-[#7a746f]">
          00%
        </div>
      </aside>
    </>
  )
}
