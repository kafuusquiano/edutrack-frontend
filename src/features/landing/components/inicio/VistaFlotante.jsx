// Lista de funcionalidades con una foto que sigue al cursor (solo con ratón y sin «reducir movimiento»).
// La foto es decorativa: la información está en el texto de cada fila.
import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'

const VistaFlotante = ({ filas }) => {
  const zona = useRef(null)
  const vista = useRef(null)
  const [activa, setActiva] = useState(null)

  useEffect(() => {
    const permitido = window.matchMedia?.('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches
    if (!permitido || !zona.current || !vista.current) return undefined
    const x = gsap.quickTo(vista.current, 'x', { duration: 0.45, ease: 'power3.out' })
    const y = gsap.quickTo(vista.current, 'y', { duration: 0.45, ease: 'power3.out' })
    const mover = (e) => {
      const caja = zona.current.getBoundingClientRect()
      x(e.clientX - caja.left)
      y(e.clientY - caja.top)
    }
    zona.current.addEventListener('pointermove', mover)
    const z = zona.current
    return () => z.removeEventListener('pointermove', mover)
  }, [])

  return (
    <div ref={zona} className="lx-funciones__zona" onPointerLeave={() => setActiva(null)}>
      <ol className="lx-funciones__lista">
        {filas.map((f, i) => (
          <li key={f.titulo} className={`lx-funcion${activa === i ? ' es-activa' : ''}`} onPointerEnter={() => setActiva(i)}>
            <span className="lx-funcion__numero" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            <h3 className="lx-funcion__titulo">{f.titulo}</h3>
            <p className="lx-funcion__texto">{f.texto}</p>
          </li>
        ))}
      </ol>
      <div ref={vista} className={`lx-funciones__vista${activa !== null ? ' es-visible' : ''}`} aria-hidden="true">
        {filas.map((f, i) => (
          <img key={f.titulo} src={f.foto} alt="" loading="lazy" className={activa === i ? 'es-actual' : undefined} />
        ))}
      </div>
    </div>
  )
}

export default VistaFlotante
