import { useEffect, useRef } from 'react'

interface NodePoint {
  ox: number
  oy: number
  x: number
  y: number
  vx: number
  vy: number
}

const MAX_RIPPLES = 3

export function ClothBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let width = 0
    let height = 0
    let cols = 0
    let rows = 0
    let spacing = 68
    let points: NodePoint[] = []

    // Preallocated flat buffers for zero per-frame GC allocations!
    let peakBuf = new Float32Array(0)
    let glintBuf = new Float32Array(0)

    const pointer = {
      x: -9999,
      y: -9999,
      vx: 0,
      vy: 0,
      active: false,
    }

    let lastScrollY = window.scrollY
    let scrollImpulse = 0
    let paused = false
    let raf = 0

    // Fixed-size ripple pool (zero splice/object allocation)
    const rippleX = new Float32Array(MAX_RIPPLES)
    const rippleY = new Float32Array(MAX_RIPPLES)
    const rippleR = new Float32Array(MAX_RIPPLES)
    const rippleS = new Float32Array(MAX_RIPPLES)
    let rippleHead = 0
    let activeRipples = 0

    const buildGrid = () => {
      // Cap DPR at 1 on non-high-DPI / 1.25 max on Retina to halve fill-rate cost
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      // 68px spacing = ~38% fewer vertices than 54px, cleaner & dramatically faster
      spacing = width < 640 ? 58 : 68
      cols = Math.ceil(width / spacing) + 3
      rows = Math.ceil(height / spacing) + 3
      const offsetX = -spacing
      const offsetY = -spacing
      const total = cols * rows

      points = new Array(total)
      for (let r = 0; r < rows; r++) {
        const oy = offsetY + r * spacing
        for (let c = 0; c < cols; c++) {
          const ox = offsetX + c * spacing
          points[r * cols + c] = { ox, oy, x: ox, y: oy, vx: 0, vy: 0 }
        }
      }

      // 2 segments per point * 4 floats = 8 floats; 3 floats per glint (x, y, r)
      peakBuf = new Float32Array(total * 8)
      glintBuf = new Float32Array(total * 3)
    }

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height)
      ctx.lineWidth = 0.85
      ctx.strokeStyle = 'rgba(217, 83, 64, 0.14)'
      ctx.beginPath()
      for (let r = 0; r < rows; r++) {
        const rowOffset = r * cols
        for (let c = 0; c < cols - 1; c++) {
          const a = points[rowOffset + c]
          const b = points[rowOffset + c + 1]
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(b.x, b.y)
        }
      }
      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows - 1; r++) {
          const a = points[r * cols + c]
          const b = points[(r + 1) * cols + c]
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(b.x, b.y)
        }
      }
      ctx.stroke()
    }

    buildGrid()
    if (prefersReduced) {
      drawStatic()
      const onStaticResize = () => {
        buildGrid()
        drawStatic()
      }
      window.addEventListener('resize', onStaticResize)
      return () => window.removeEventListener('resize', onStaticResize)
    }

    let resizeTimer = 0
    const onResize = () => {
      window.clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(buildGrid, 120)
    }

    const onPointerMove = (e: PointerEvent) => {
      if (pointer.active) {
        let vx = (e.clientX - pointer.x) * 0.45
        let vy = (e.clientY - pointer.y) * 0.45
        if (vx > 22) vx = 22
        else if (vx < -22) vx = -22
        if (vy > 22) vy = 22
        else if (vy < -22) vy = -22
        pointer.vx = vx
        pointer.vy = vy
      } else {
        pointer.vx = 0
        pointer.vy = 0
      }
      pointer.x = e.clientX
      pointer.y = e.clientY
      pointer.active = true
    }

    const onPointerLeave = () => {
      pointer.active = false
      pointer.vx = 0
      pointer.vy = 0
    }

    const onPointerDown = (e: PointerEvent) => {
      rippleX[rippleHead] = e.clientX
      rippleY[rippleHead] = e.clientY
      rippleR[rippleHead] = 0
      rippleS[rippleHead] = 1
      rippleHead = (rippleHead + 1) % MAX_RIPPLES
      activeRipples = MAX_RIPPLES
    }

    const onScroll = () => {
      const y = window.scrollY
      const delta = (y - lastScrollY) * 0.1
      scrollImpulse = delta > 10 ? 10 : delta < -10 ? -10 : delta
      lastScrollY = y
    }

    const onVisibility = () => {
      paused = document.hidden
    }

    window.addEventListener('resize', onResize, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('pointerleave', onPointerLeave)
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)

    const radius = 135
    const radiusSq = radius * radius
    const stiffness = 0.05
    const neighborPull = 0.095
    const damping = 0.855
    const maxRipRadius = 1400

    let time = 0

    const tick = () => {
      raf = requestAnimationFrame(tick)
      if (paused) return

      time += 0.013
      pointer.vx *= 0.82
      pointer.vy *= 0.82
      scrollImpulse *= 0.85

      let anyRipple = false
      if (activeRipples > 0) {
        for (let k = 0; k < MAX_RIPPLES; k++) {
          if (rippleS[k] > 0.04) {
            rippleR[k] += 10
            rippleS[k] *= 0.94
            if (rippleR[k] > maxRipRadius || rippleS[k] <= 0.04) {
              rippleS[k] = 0
            } else {
              anyRipple = true
            }
          }
        }
        if (!anyRipple) activeRipples = 0
      }

      const doScroll = scrollImpulse > 0.08 || scrollImpulse < -0.08
      const scrollForce = scrollImpulse * 0.04
      const ptrActive = pointer.active
      const ptrX = pointer.x
      const ptrY = pointer.y
      const ptrVx = pointer.vx
      const ptrVy = pointer.vy

      // 1. Physics pass (zero allocations)
      for (let r = 0; r < rows; r++) {
        const rowOffset = r * cols
        const sinRow = r * 0.34
        const cosRow = r * 0.18

        for (let c = 0; c < cols; c++) {
          const p = points[rowOffset + c]

          const breezeX = Math.sin(time + sinRow + c * 0.2) * 2.2
          const breezeY = Math.cos(time * 0.82 + c * 0.28 + cosRow) * 2.2

          p.vx += (p.ox + breezeX - p.x) * stiffness
          p.vy += (p.oy + breezeY - p.y) * stiffness

          if (doScroll) p.vy -= scrollForce

          let nx = 0
          let ny = 0
          let nc = 0
          if (c > 0) {
            const left = points[rowOffset + c - 1]
            nx += left.x + spacing
            ny += left.y
            nc++
          }
          if (c < cols - 1) {
            const right = points[rowOffset + c + 1]
            nx += right.x - spacing
            ny += right.y
            nc++
          }
          if (r > 0) {
            const up = points[rowOffset - cols + c]
            nx += up.x
            ny += up.y + spacing
            nc++
          }
          if (r < rows - 1) {
            const down = points[rowOffset + cols + c]
            nx += down.x
            ny += down.y - spacing
            nc++
          }
          if (nc > 0) {
            const inv = 1 / nc
            p.vx += (nx * inv - p.x) * neighborPull
            p.vy += (ny * inv - p.y) * neighborPull
          }

          if (ptrActive) {
            const dx = p.x - ptrX
            const dy = p.y - ptrY
            const distSq = dx * dx + dy * dy
            if (distSq < radiusSq && distSq > 1) {
              const dist = Math.sqrt(distSq)
              const t = 1 - dist / radius
              const falloff = t * t
              const invDist = 1 / dist
              p.vx += ptrVx * falloff * 0.26 + dx * invDist * falloff * 0.42
              p.vy += ptrVy * falloff * 0.26 + dy * invDist * falloff * 0.42
            }
          }

          if (anyRipple) {
            for (let k = 0; k < MAX_RIPPLES; k++) {
              const s = rippleS[k]
              if (s <= 0.04) continue
              const dx = p.x - rippleX[k]
              const dy = p.y - rippleY[k]
              const distSq = dx * dx + dy * dy
              const rr = rippleR[k]
              const minR = rr - 48
              const maxR = rr + 48
              if (distSq > minR * minR && distSq < maxR * maxR && distSq > 1) {
                const dist = Math.sqrt(distSq)
                const band = Math.abs(dist - rr)
                const push = (1 - band / 48) * s * 1.65
                const invDist = 1 / dist
                p.vx += dx * invDist * push
                p.vy += dy * invDist * push
              }
            }
          }
        }
      }

      // 2. Integrate positions
      const total = points.length
      for (let i = 0; i < total; i++) {
        const p = points[i]
        p.vx *= damping
        p.vy *= damping
        p.x += p.vx
        p.y += p.vy
      }

      // 3. Draw batched passes with ZERO object/array allocation
      ctx.clearRect(0, 0, width, height)

      // Base slate-blue mesh
      ctx.lineWidth = 0.85
      ctx.strokeStyle = 'rgba(217, 83, 64, 0.14)'
      ctx.beginPath()
      for (let r = 0; r < rows; r++) {
        const rowOffset = r * cols
        for (let c = 0; c < cols - 1; c++) {
          const a = points[rowOffset + c]
          const b = points[rowOffset + c + 1]
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(b.x, b.y)
        }
      }
      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows - 1; r++) {
          const a = points[r * cols + c]
          const b = points[(r + 1) * cols + c]
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(b.x, b.y)
        }
      }
      ctx.stroke()

      // Mid-fold steel-blue lines drawn directly; peak & glint stored into flat Float32Arrays
      let peakLen = 0
      let glintLen = 0
      let midDrawn = false

      ctx.beginPath()
      for (let r = 0; r < rows; r++) {
        const rowOffset = r * cols
        for (let c = 0; c < cols; c++) {
          const a = points[rowOffset + c]
          const disp = Math.abs(a.x - a.ox) + Math.abs(a.y - a.oy)
          if (disp > 5.5) {
            if (c < cols - 1) {
              const b = points[rowOffset + c + 1]
              if (disp > 13.5) {
                peakBuf[peakLen++] = a.x
                peakBuf[peakLen++] = a.y
                peakBuf[peakLen++] = b.x
                peakBuf[peakLen++] = b.y
              } else {
                ctx.moveTo(a.x, a.y)
                ctx.lineTo(b.x, b.y)
                midDrawn = true
              }
            }
            if (r < rows - 1) {
              const d = points[rowOffset + cols + c]
              if (disp > 13.5) {
                peakBuf[peakLen++] = a.x
                peakBuf[peakLen++] = a.y
                peakBuf[peakLen++] = d.x
                peakBuf[peakLen++] = d.y
              } else {
                ctx.moveTo(a.x, a.y)
                ctx.lineTo(d.x, d.y)
                midDrawn = true
              }
            }
            if (disp > 11) {
              const intensity = disp > 37 ? 1 : (disp - 11) / 26
              glintBuf[glintLen++] = a.x
              glintBuf[glintLen++] = a.y
              glintBuf[glintLen++] = 1 + intensity * 1.2
            }
          }
        }
      }

      if (midDrawn) {
        ctx.lineWidth = 1.05
        ctx.strokeStyle = 'rgba(224, 96, 68, 0.34)'
        ctx.stroke()
      }

      if (peakLen > 0) {
        ctx.beginPath()
        for (let i = 0; i < peakLen; i += 4) {
          ctx.moveTo(peakBuf[i], peakBuf[i + 1])
          ctx.lineTo(peakBuf[i + 2], peakBuf[i + 3])
        }
        ctx.lineWidth = 1.2
        ctx.strokeStyle = 'rgba(245, 240, 236, 0.44)'
        ctx.stroke()
      }

      if (glintLen > 0) {
        ctx.fillStyle = 'rgba(245, 240, 236, 0.48)'
        ctx.beginPath()
        for (let i = 0; i < glintLen; i += 3) {
          const gx = glintBuf[i]
          const gy = glintBuf[i + 1]
          const gr = glintBuf[i + 2]
          ctx.moveTo(gx + gr, gy)
          ctx.arc(gx, gy, gr, 0, Math.PI * 2)
        }
        ctx.fill()
      }
    }

    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(resizeTimer)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('pointerleave', onPointerLeave)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  )
}
