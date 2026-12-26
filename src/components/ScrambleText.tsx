import { useEffect, useRef, useState } from 'react'

interface ScrambleTextProps {
  text: string
  className?: string
  duration?: number
}

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#$%&*+/<>'

export function ScrambleText({
  text,
  className = '',
  duration = 750,
}: ScrambleTextProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const [output, setOutput] = useState(text)
  const [started, setStarted] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setStarted(true)
          observer.disconnect()
        }
      },
      { threshold: 0.4 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!started) return
    const start = performance.now()
    let raf = 0

    const frame = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const locked = Math.floor(t * text.length)
      let next = ''
      for (let i = 0; i < text.length; i++) {
        const ch = text[i]
        if (ch === ' ' || ch === '&' || ch === '.' || ch === "'") {
          next += ch
        } else if (i < locked) {
          next += ch
        } else if (i < locked + 3) {
          next += GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
        } else {
          next += ch
        }
      }
      setOutput(next)
      if (t < 1) {
        raf = requestAnimationFrame(frame)
      } else {
        setOutput(text)
      }
    }

    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [duration, started, text])

  return (
    <span ref={ref} className={className}>
      {output}
    </span>
  )
}
