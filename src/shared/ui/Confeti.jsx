// Confeti de celebración (canvas, sin librerías): dos cañones desde las esquinas inferiores y una lluvia suave.
// Colores de la marca y de las tres partes (canvas no lee variables CSS). Con «reducir movimiento» no se dibuja:
// quien lo usa ya comunica el logro con texto. No captura clics (pointer-events: none).
import { useEffect, useRef } from 'react'

const COLORES = ['#0053F4', '#011961', '#60BFF2', '#5B3CC4', '#2E9BD6', '#12704A', '#FFFFFF']
const DURACION = 320 // cuadros (~5 s a 60 fps)

const crearPieza = (ancho, alto, origen) => {
  const desdeIzquierda = origen === 'izquierda'
  const lluvia = origen === 'lluvia'
  const angulo = lluvia ? Math.PI / 2 : (desdeIzquierda ? -Math.PI / 3 : -2 * Math.PI / 3) + (Math.random() - 0.5) * 0.7
  const fuerza = lluvia ? 1 + Math.random() * 2 : 13 + Math.random() * 9
  return {
    x: lluvia ? Math.random() * ancho : desdeIzquierda ? -10 : ancho + 10,
    y: lluvia ? -20 - Math.random() * alto * 0.5 : alto * 0.92,
    vx: Math.cos(angulo) * fuerza,
    vy: Math.sin(angulo) * fuerza,
    w: 6 + Math.random() * 8,
    h: 9 + Math.random() * 8,
    rot: Math.random() * 360,
    vr: -9 + Math.random() * 18,
    color: COLORES[Math.floor(Math.random() * COLORES.length)],
    forma: Math.random() < 0.3 ? 'circulo' : 'tira',
    oscila: Math.random() * Math.PI * 2,
  }
}

export const Confeti = ({ activo, alTerminar }) => {
  const lienzo = useRef(null)

  useEffect(() => {
    if (!activo) return undefined
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { alTerminar?.(); return undefined }
    const canvas = lienzo.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    const escala = Math.min(window.devicePixelRatio || 1, 2)
    const ancho = window.innerWidth
    const alto = window.innerHeight
    canvas.width = ancho * escala
    canvas.height = alto * escala
    ctx.scale(escala, escala)

    const cantidad = ancho < 640 ? 70 : 120
    const piezas = [
      ...Array.from({ length: cantidad }, () => crearPieza(ancho, alto, 'izquierda')),
      ...Array.from({ length: cantidad }, () => crearPieza(ancho, alto, 'derecha')),
      ...Array.from({ length: cantidad / 2 }, () => crearPieza(ancho, alto, 'lluvia')),
    ]

    let cuadro = 0
    let id
    const dibujar = () => {
      ctx.clearRect(0, 0, ancho, alto)
      const desvanecer = Math.max(0, Math.min(1, (DURACION - cuadro) / 60))
      for (const p of piezas) {
        p.vy += 0.32            // gravedad
        p.vx *= 0.985           // aire
        p.vy = Math.min(p.vy, 6.5)
        p.oscila += 0.08
        p.x += p.vx + Math.sin(p.oscila) * 0.6
        p.y += p.vy
        p.rot += p.vr
        ctx.save()
        ctx.globalAlpha = desvanecer
        ctx.translate(p.x, p.y)
        ctx.rotate((p.rot * Math.PI) / 180)
        ctx.fillStyle = p.color
        if (p.forma === 'circulo') { ctx.beginPath(); ctx.arc(0, 0, p.w / 2.4, 0, Math.PI * 2); ctx.fill() }
        else ctx.fillRect(-p.w / 2, -p.h / 2 * Math.abs(Math.cos(p.oscila)), p.w, p.h * Math.abs(Math.cos(p.oscila)) + 1)
        ctx.restore()
      }
      cuadro++
      if (cuadro < DURACION) id = requestAnimationFrame(dibujar)
      else { ctx.clearRect(0, 0, ancho, alto); alTerminar?.() }
    }
    id = requestAnimationFrame(dibujar)
    return () => cancelAnimationFrame(id)
  }, [activo]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!activo) return null
  return <canvas ref={lienzo} aria-hidden="true" className="ui-confeti" />
}

export default Confeti
