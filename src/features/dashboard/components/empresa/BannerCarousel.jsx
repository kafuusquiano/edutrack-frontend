// Carrusel de banners del panel de la empresa
import { useState, useEffect, useRef } from 'react'
import { ChevronLeft, ChevronRight, Award } from 'lucide-react'

/* ─────────────────────────────────────────────────────────────
   BANNERS — agrega tus imágenes PNG en src/assets/images/
   y actualiza los campos src, nombre, carrera y logro.
   ───────────────────────────────────────────────────────────── */
// TODO: REDISEÑO — textos y colores de los banners definidos en JS: llevarlos al design system
export const BANNERS = [
  {
    id: 1,
    src: new URL('../../../../assets/images/banners/empresa-banner1.webp', import.meta.url).href,
    nombre:  'Ana García López',
    carrera: 'Ingeniería de Sistemas',
    logro:   'Mejor practicante del mes · Mayo 2026',
    empresa: 'TechCorp Perú',
    gradient: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 60%, #4f46e5 100%)',
  },
  {
    id: 2,
    src: new URL('../../../../assets/images/banners/empresa-banner2.webp', import.meta.url).href,
    nombre:  'Carlos Mendoza Ríos',
    carrera: 'Ingeniería de Software',
    logro:   '100% de horas completadas · Junio 2026',
    empresa: 'Innova Solutions SAC',
    gradient: 'linear-gradient(135deg, #064e3b 0%, #059669 60%, #10b981 100%)',
  },
  {
    id: 3,
    src: new URL('../../../../assets/images/banners/empresa-banner3.webp', import.meta.url).href,
    nombre:  'Lucía Paredes Torres',
    carrera: 'Ingeniería Industrial',
    logro:   'Evaluación sobresaliente · Julio 2026',
    empresa: 'Global Industries SAC',
    gradient: 'linear-gradient(135deg, #4c1d95 0%, #7c3aed 60%, #a78bfa 100%)',
  },
  {
    id: 4,
    src: new URL('../../../../assets/images/banners/empresa-banner4.webp', import.meta.url).href,
    nombre:  'María Flores Quispe',
    carrera: 'Ingeniería de Sistemas',
    logro:   'Proyecto entregado antes de plazo · Agosto 2026',
    empresa: 'Digital Labs Perú',
    gradient: 'linear-gradient(135deg, #0c4a6e 0%, #0284c7 60%, #38bdf8 100%)',
  },
  {
    id: 5,
    src: new URL('../../../../assets/images/banners/empresa-banner5.webp', import.meta.url).href,
    nombre:  'Diego Vargas Huanca',
    carrera: 'Ingeniería Industrial',
    logro:   'Mejor evaluación del ciclo · Agosto 2026',
    empresa: 'Manufactura Andina SAC',
    gradient: 'linear-gradient(135deg, #134e4a 0%, #0d9488 60%, #2dd4bf 100%)',
  },
  {
    id: 6,
    src: new URL('../../../../assets/images/banners/empresa-banner6.webp', import.meta.url).href,
    nombre:  'Valeria Chávez Ramos',
    carrera: 'Ingeniería de Software',
    logro:   'Innovación tecnológica destacada · Sept 2026',
    empresa: 'StartUp Lima Tech',
    gradient: 'linear-gradient(135deg, #7f1d1d 0%, #dc2626 60%, #f87171 100%)',
  },
]

/* ── Carrusel ── */
export const Carousel = () => {
  const [idx, setIdx]       = useState(0)
  const [fading, setFading] = useState(false)
  const timer               = useRef(null)

  const go = (next) => {
    setFading(true)
    setTimeout(() => {
      setIdx((next + BANNERS.length) % BANNERS.length)
      setFading(false)
    }, 220)
  }

  useEffect(() => {
    timer.current = setInterval(() => go(idx + 1), 5000)
    return () => clearInterval(timer.current)
  }, [idx])

  const b = BANNERS[idx]

  return (
    <div className="edc-carousel">
      {/* Fondo degradado (siempre visible como fallback) */}
      <div
        className="edc-carousel__bg"
        style={{ background: b.gradient }}
      />

      {/* Imagen PNG — se oculta sola si el archivo no existe aún */}
      <img
        key={b.id}
        src={b.src}
        alt={b.nombre}
        className={`edc-carousel__img${fading ? ' edc-carousel__img--fade' : ''}`}
        onError={e => { e.currentTarget.style.display = 'none' }}
      />

      {/* Capa de oscurecimiento */}
      <div className="edc-carousel__scrim" />

      {/* Contenido */}
      <div className={`edc-carousel__body${fading ? ' edc-carousel__body--fade' : ''}`}>
        <span className="edc-carousel__badge">
          <Award size={13} strokeWidth={2.5} />
          Estudiante Destacado
        </span>
        <h3 className="edc-carousel__name">{b.nombre}</h3>
        <p className="edc-carousel__carrera">{b.carrera}</p>
        <p className="edc-carousel__logro">{b.logro}</p>
      </div>

      {/* Flechas */}
      <button
        className="edc-carousel__arrow edc-carousel__arrow--l"
        onClick={() => go(idx - 1)}
        aria-label="Anterior"
      >
        <ChevronLeft size={18} strokeWidth={2.5} />
      </button>
      <button
        className="edc-carousel__arrow edc-carousel__arrow--r"
        onClick={() => go(idx + 1)}
        aria-label="Siguiente"
      >
        <ChevronRight size={18} strokeWidth={2.5} />
      </button>

      {/* Indicadores */}
      <div className="edc-carousel__dots">
        {BANNERS.map((_, i) => (
          <button
            key={i}
            className={`edc-carousel__dot${i === idx ? ' edc-carousel__dot--on' : ''}`}
            onClick={() => go(i)}
            aria-label={`Ir a slide ${i + 1}`}
          />
        ))}
      </div>
    </div>
  )
}
