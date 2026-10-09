// Carrusel de banners del panel del estudiante
import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'

/* ─────────────────────────────────────────────────────────────
   BANNERS DEL CARRUSEL
   Agrega o quita entradas aquí. Pon tus PNGs en:
   src/assets/images/banners/
   y actualiza src, alt y opcionalmente link.
   ───────────────────────────────────────────────────────────── */
// TODO: REDISEÑO — textos y colores de los banners definidos en JS: llevarlos al design system
export const BANNERS = [
  {
    id: 'banner-1',
    src: new URL('../../../../assets/images/banners/banner1.webp', import.meta.url).href,
    alt: 'Fecha límite de horas',
    titulo: 'Registra tus horas a tiempo',
    subtitulo: 'No pierdas tu avance del ciclo',
    destacado: 'Hasta el 30 de septiembre',
    link: null,
    boton: null,
    overlay: 'rgba(0, 0, 0, 0.15)',  // navy oscuro
  },
  {
    id: 'banner-2',
    src: new URL('../../../../assets/images/banners/banner2.webp', import.meta.url).href,
    alt: 'Documentos al día',
    titulo: '¿Tienes todos tus documentos al día?',
    subtitulo: 'Revisa antes de que cierren los plazos',
    destacado: null,
    link: '/estudiante/documentos',
    boton: 'Ir a documentos',
    overlay: 'rgba(0, 0, 0, 0.15)',// teal
  },
  {
    id: 'banner-3',
    src: new URL('../../../../assets/images/banners/banner3.webp', import.meta.url).href,
    alt: 'Motivacional',
    titulo: 'Tu práctica es el primer paso de tu carrera',
    subtitulo: 'EduTrack te acompaña en cada etapa',
    destacado: null,
    link: null,
    boton: null,
    overlay: 'rgba(0, 0, 0, 0.15)',  // indigo
  },
  {
    id: 'banner-4',
    src: new URL('../../../../assets/images/banners/banner4.webp', import.meta.url).href,
    alt: 'Evaluaciones',
    titulo: '¿Ya completaste tu autoevaluación?',
    subtitulo: 'Tu supervisor también está esperando calificarte',
    destacado: null,
    link: '/estudiante/evaluaciones',
    boton: 'Ver evaluaciones',
    overlay: 'rgba(0, 0, 0, 0.15)',  // naranja oscuro
  },
  {
    id: 'banner-5',
    src: new URL('../../../../assets/images/banners/banner5.webp', import.meta.url).href,
    alt: 'Convenio por vencer',
    titulo: 'Tu convenio vence pronto',
    subtitulo: 'Coordina con tu institución para renovarlo',
    destacado: 'Urgente',
    link: null,
    boton: null,
    overlay: 'rgba(0, 0, 0, 0.15)',  // rojo oscuro
  },
  {
    id: 'banner-6',
    src: new URL('../../../../assets/images/banners/banner6.webp', import.meta.url).href,
    alt: 'Nuevas empresas',
    titulo: 'Nuevas empresas disponibles este ciclo',
    subtitulo: 'Encuentra tu lugar ideal para practicar',
    destacado: '12+ empresas',
    link: '/estudiante/solicitudes',
    boton: 'Explorar empresas',
    overlay: 'rgba(0, 0, 0, 0.15)',
  },
  {
    id: 'banner-7',
    src: new URL('../../../../assets/images/banners/banner7.webp', import.meta.url).href,
    alt: 'Cierre de ciclo',
    titulo: 'El ciclo cierra pronto',
    subtitulo: 'Asegúrate de tener todo subido antes de la fecha límite',
    destacado: null,
    link: null,
    boton: 'Ver mis pendientes',
    overlay: 'rgba(0, 0, 0, 0.15)',   // midnight blue
  },
]

/* ─────────────────────────────────────────────────────────────
   CARRUSEL CON TEXTO SUPERPUESTO
   ───────────────────────────────────────────────────────────── */
export const BannerCarousel = () => {
  const [idx,    setIdx]    = useState(0)
  const [fading, setFading] = useState(false)
  const timer = useRef(null)

  const go = (next) => {
    setFading(true)
    setTimeout(() => {
      setIdx((next + BANNERS.length) % BANNERS.length)
      setFading(false)
    }, 220)
  }

  const resetTimer = (next) => {
    clearInterval(timer.current)
    go(next)
    timer.current = setInterval(() => go(idx + 1), 5000)
  }

  useEffect(() => {
    timer.current = setInterval(() => go(idx + 1), 5000)
    return () => clearInterval(timer.current)
  }, [idx])

  const b = BANNERS[idx]

  return (
    <div className={`esd-banner${fading ? ' esd-banner--fading' : ''}`}>
      {/* Imagen de fondo */}
      <img src={b.src} alt={b.alt} className="esd-banner__bg" />

      {/* Overlay de color */}
      <div className="esd-banner__overlay" style={{ background: b.overlay }} />

      {/* Texto superpuesto */}
      <div className="esd-banner__content">
        {b.destacado && (
          <span className="esd-banner__destacado">{b.destacado}</span>
        )}
        <h2 className="esd-banner__titulo">{b.titulo}</h2>
        <p className="esd-banner__subtitulo">{b.subtitulo}</p>
        {b.boton && b.link && (
          <Link to={b.link} className="esd-banner__boton">{b.boton}</Link>
        )}
      </div>

      {/* Flechas */}
      <button
        className="esd-banner__arrow esd-banner__arrow--l"
        onClick={() => resetTimer(idx - 1)}
        aria-label="Banner anterior"
      >
        <ChevronLeft size={18} strokeWidth={2.5} />
      </button>
      <button
        className="esd-banner__arrow esd-banner__arrow--r"
        onClick={() => resetTimer(idx + 1)}
        aria-label="Banner siguiente"
      >
        <ChevronRight size={18} strokeWidth={2.5} />
      </button>

      {/* Dots */}
      <div className="esd-banner__dots">
        {BANNERS.map((_, i) => (
          <button
            key={i}
            className={`esd-banner__dot${i === idx ? ' esd-banner__dot--on' : ''}`}
            onClick={() => resetTimer(i)}
            aria-label={`Ir al banner ${i + 1}`}
          />
        ))}
      </div>
    </div>
  )
}
