// Animación de celebración al completar las horas requeridas
import { useEffect, useRef } from 'react'

/* ── Confetti canvas ── */
export const Confetti = ({ active }) => {
  const canvasRef = useRef(null)
  const animRef   = useRef(null)

  useEffect(() => {
    if (!active) return
    // Con «reducir movimiento» no hay animación (el aviso de horas completadas ya lo comunica)
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    canvas.width  = window.innerWidth
    canvas.height = window.innerHeight

    // Colores de la marca y de las tres partes (tokens.css): canvas no lee variables CSS
    const COLORS = ['#0053F4', '#011961', '#60BFF2', '#5B3CC4', '#2E9BD6', '#12704A']
    const pieces = Array.from({ length: 150 }, () => ({
      x:     Math.random() * canvas.width,
      y:     Math.random() * -canvas.height,
      w:     6 + Math.random() * 9,
      h:     10 + Math.random() * 7,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      rot:   Math.random() * 360,
      vx:    -2.5 + Math.random() * 5,
      vy:    3 + Math.random() * 4,
      vr:    -4 + Math.random() * 8,
    }))

    let frame = 0
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      pieces.forEach(p => {
        ctx.save()
        ctx.translate(p.x + p.w / 2, p.y + p.h / 2)
        ctx.rotate((p.rot * Math.PI) / 180)
        ctx.fillStyle = p.color
        ctx.globalAlpha = Math.max(0, 1 - frame / 200)
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
        ctx.restore()
        p.x  += p.vx
        p.y  += p.vy
        p.rot += p.vr
      })
      frame++
      if (frame < 260) animRef.current = requestAnimationFrame(draw)
      else ctx.clearRect(0, 0, canvas.width, canvas.height)
    }
    animRef.current = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(animRef.current)
  }, [active])

  if (!active) return null
  return (
    <canvas ref={canvasRef} style={{
      position: 'fixed', top: 0, left: 0,
      width: '100vw', height: '100vh',
      pointerEvents: 'none', zIndex: 9999,
    }} />
  )
}
