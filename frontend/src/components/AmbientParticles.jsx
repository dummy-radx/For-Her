import { useEffect, useRef } from 'react'

export default function AmbientParticles() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let rafId = 0
    let w = (canvas.width = window.innerWidth)
    let h = (canvas.height = window.innerHeight)
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const pointer = { x: -9999, y: -9999 }
    const onMove = (e) => {
      pointer.x = e.clientX
      pointer.y = e.clientY
    }
    const onLeave = () => {
      pointer.x = -9999
      pointer.y = -9999
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerleave', onLeave)

    const count = Math.min(85, Math.max(42, Math.floor((w * h) / 22000)))
    const palette = [
      [255, 62, 98],   // rose crimson
      [255, 138, 162], // petal blush
      [246, 214, 156], // firefly gold
      [212, 185, 255], // moonlight lilac
    ]

    const particles = Array.from({ length: count }, () => {
      const color = palette[Math.floor(Math.random() * palette.length)]
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.9 + Math.random() * 2.1,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -0.12 - Math.random() * 0.28,
        phase: Math.random() * Math.PI * 2,
        speed: 0.008 + Math.random() * 0.016,
        alpha: 0.22 + Math.random() * 0.5,
        color,
      }
    })

    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      for (const p of particles) {
        if (!reduced) {
          p.phase += p.speed
          p.x += p.vx + Math.sin(p.phase) * 0.14
          p.y += p.vy

          const dx = p.x - pointer.x
          const dy = p.y - pointer.y
          const dist = Math.hypot(dx, dy)
          if (dist < 140 && dist > 0.1) {
            const push = ((140 - dist) / 140) * 0.45
            p.x += (dx / dist) * push
            p.y += (dy / dist) * push
          }

          if (p.y < -12) {
            p.y = h + 12
            p.x = Math.random() * w
          }
          if (p.x < -12) p.x = w + 12
          if (p.x > w + 12) p.x = -12
        }

        const pulse = 0.55 + 0.45 * Math.sin(p.phase * 1.4)
        const a = p.alpha * pulse
        const [r, g, b] = p.color

        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5.2)
        grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${a})`)
        grad.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, ${a * 0.35})`)
        grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)

        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r * 5.2, 0, Math.PI * 2)
        ctx.fill()
      }
      if (!reduced) {
        rafId = requestAnimationFrame(draw)
      }
    }

    draw()

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return <canvas ref={canvasRef} className="ambient-canvas" aria-hidden="true" />
}
