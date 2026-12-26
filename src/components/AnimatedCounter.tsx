import { useEffect, useRef, useState } from 'react'

interface AnimatedCounterProps {
  /** Raw display string like "1,482", "2.4k", "6+ yrs", "28" OR pass numeric `value` */
  text?: string
  value?: number
  duration?: number
  className?: string
}

function parseMetricString(raw: string): {
  prefix: string
  num: number
  decimals: number
  useCommas: boolean
  suffix: string
} | null {
  const match = raw.match(/^([^\d]*)([\d,]+(?:\.\d+)?)(.*)$/)
  if (!match) return null
  const [, prefix, numStr, suffix] = match
  const useCommas = numStr.includes(',')
  const cleaned = numStr.replace(/,/g, '')
  const decimals = cleaned.includes('.') ? cleaned.split('.')[1].length : 0
  const num = Number.parseFloat(cleaned)
  if (Number.isNaN(num)) return null
  return { prefix, num, decimals, useCommas, suffix }
}

export function AnimatedCounter({
  text,
  value,
  duration = 1100,
  className = '',
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const [hasStarted, setHasStarted] = useState(false)
  const [display, setDisplay] = useState<string>(() => {
    if (typeof value === 'number') return '0'
    return text ?? '0'
  })

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) {
      setDisplay(typeof value === 'number' ? value.toLocaleString() : text ?? '')
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setHasStarted(true)
          observer.disconnect()
        }
      },
      { threshold: 0.25 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [text, value])

  useEffect(() => {
    if (!hasStarted) return

    const parsed =
      typeof value === 'number'
        ? { prefix: '', num: value, decimals: 0, useCommas: true, suffix: '' }
        : text
          ? parseMetricString(text)
          : null

    if (!parsed) {
      setDisplay(text ?? '')
      return
    }

    const start = performance.now()
    let raf = 0

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      // Ease-out expo
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t)
      const current = parsed.num * eased
      let formatted =
        parsed.decimals > 0
          ? current.toFixed(parsed.decimals)
          : Math.round(current).toString()
      if (parsed.useCommas) {
        const [intPart, decPart] = formatted.split('.')
        formatted = Number(intPart).toLocaleString() + (decPart ? `.${decPart}` : '')
      }
      setDisplay(`${parsed.prefix}${formatted}${parsed.suffix}`)
      if (t < 1) raf = requestAnimationFrame(tick)
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [duration, hasStarted, text, value])

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {display}
    </span>
  )
}
