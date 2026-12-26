import { useEffect, useRef } from 'react'

const TRAIL_LEN = 16

function createHaloSprite() {
  const size = 96
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  const gctx = c.getContext('2d')
  if (!gctx) return c
  const half = size / 2
  const grad = gctx.createRadialGradient(half, half, 0, half, half, half)
  grad.addColorStop(0, 'rgba(226, 232, 240, 0.42)')
  grad.addColorStop(0.4, 'rgba(226, 232, 240, 0.16)')
  grad.addColorStop(1, 'rgba(226, 232, 240, 0)')
  gctx.fillStyle = grad
  gctx.fillRect(0, 0, size, size)
  return c
}

export function CustomCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!isFinePointer || prefersReduced) return

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    document.documentElement.classList.add('has-custom-cursor')

    // Pre-rendered halo sprite — zero gradient allocation per frame!
    const haloSprite = createHaloSprite()

    let width = 0
    let height = 0
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    const trailX = new Float32Array(TRAIL_LEN).fill(-100)
    const trailY = new Float32Array(TRAIL_LEN).fill(-100)

    const MAX_RIP = 3
    const ripX = new Float32Array(MAX_RIP)
    const ripY = new Float32Array(MAX_RIP)
    const ripR = new Float32Array(MAX_RIP)
    const ripA = new Float32Array(MAX_RIP)
    let ripHead = 0

    let targetX = -100
    let targetY = -100
    let orbRadius = 5.5
    let targetRadius = 5.5
    let opacity = 0
    let targetOpacity = 0
    let hovering = false
    let running = false
    let raf = 0

    const animate = () => {
      ctx.clearRect(0, 0, width, height)

      opacity += (targetOpacity - opacity) * 0.22
      orbRadius += (targetRadius - orbRadius) * 0.22

      trailX[0] += (targetX - trailX[0]) * 0.54
      trailY[0] += (targetY - trailY[0]) * 0.54

      let maxMove = Math.abs(targetX - trailX[0]) + Math.abs(targetY - trailY[0])
      for (let i = 1; i < TRAIL_LEN; i++) {
        const dx = trailX[i - 1] - trailX[i]
        const dy = trailY[i - 1] - trailY[i]
        trailX[i] += dx * 0.46
        trailY[i] += dy * 0.46
        maxMove += Math.abs(dx) + Math.abs(dy)
      }

      if (opacity > 0.01) {
        ctx.lineCap = 'round'
        for (let i = TRAIL_LEN - 1; i >= 1; i--) {
          const t = 1 - i / TRAIL_LEN
          const segAlpha = t * t * 0.55 * opacity
          ctx.lineWidth = Math.max(0.6, t * orbRadius * 1.45)
          ctx.strokeStyle = `rgba(226, 232, 240, ${segAlpha.toFixed(3)})`
          ctx.beginPath()
          ctx.moveTo(trailX[i], trailY[i])
          ctx.lineTo(trailX[i - 1], trailY[i - 1])
          ctx.stroke()
        }

        const hx = trailX[0]
        const hy = trailY[0]
        const haloSize = orbRadius * (hovering ? 8.2 : 7.4)
        ctx.globalAlpha = opacity
        ctx.drawImage(haloSprite, hx - haloSize * 0.5, hy - haloSize * 0.5, haloSize, haloSize)
        ctx.globalAlpha = 1

        if (hovering) {
          ctx.beginPath()
          ctx.arc(hx, hy, orbRadius, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(226, 232, 240, ${(0.14 * opacity).toFixed(3)})`
          ctx.fill()
          ctx.lineWidth = 1.5
          ctx.strokeStyle = `rgba(226, 232, 240, ${(0.9 * opacity).toFixed(3)})`
          ctx.stroke()

          ctx.beginPath()
          ctx.arc(hx, hy, 2.2, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(241, 245, 249, ${opacity.toFixed(3)})`
          ctx.fill()
        } else {
          ctx.beginPath()
          ctx.arc(hx, hy, orbRadius, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(226, 232, 240, ${opacity.toFixed(3)})`
          ctx.fill()
        }
      }

      let hasRip = false
      for (let k = 0; k < MAX_RIP; k++) {
        if (ripA[k] > 0.02) {
          ripR[k] += 2.6
          ripA[k] *= 0.9
          ctx.beginPath()
          ctx.arc(ripX[k], ripY[k], ripR[k], 0, Math.PI * 2)
          ctx.lineWidth = 1.25
          ctx.strokeStyle = `rgba(226, 232, 240, ${ripA[k].toFixed(3)})`
          ctx.stroke()
          hasRip = true
        }
      }

      if (
        maxMove > 0.6 ||
        hasRip ||
        Math.abs(targetRadius - orbRadius) > 0.08 ||
        Math.abs(targetOpacity - opacity) > 0.015
      ) {
        raf = requestAnimationFrame(animate)
      } else {
        running = false
      }
    }

    const startLoop = () => {
      if (!running) {
        running = true
        raf = requestAnimationFrame(animate)
      }
    }

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX
      targetY = e.clientY
      if (targetOpacity === 0) {
        trailX.fill(targetX)
        trailY.fill(targetY)
      }
      targetOpacity = 1

      const el = e.target as HTMLElement | null
      hovering = Boolean(el?.closest('a, button, [role="tab"]'))
      targetRadius = hovering ? 16 : 5.5
      startLoop()
    }

    const onDown = (e: MouseEvent) => {
      targetRadius = hovering ? 13 : 4
      ripX[ripHead] = e.clientX
      ripY[ripHead] = e.clientY
      ripR[ripHead] = orbRadius
      ripA[ripHead] = 0.72
      ripHead = (ripHead + 1) % MAX_RIP
      startLoop()
    }

    const onUp = () => {
      targetRadius = hovering ? 16 : 5.5
      startLoop()
    }

    const onLeave = () => {
      targetOpacity = 0
      startLoop()
    }

    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('mousemove', onMove, { passive: true })
    window.addEventListener('mousedown', onDown, { passive: true })
    window.addEventListener('mouseup', onUp, { passive: true })
    document.addEventListener('mouseleave', onLeave)

    return () => {
      cancelAnimationFrame(raf)
      document.documentElement.classList.remove('has-custom-cursor')
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mousedown', onDown)
      window.removeEventListener('mouseup', onUp)
      document.removeEventListener('mouseleave', onLeave)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[120] hidden md:block"
    />
  )
}
