// src/features/landing/components/HeroCarousel/HeroCarousel.jsx
//
// CARRUSEL HERO — ocupa 100% del ancho de pantalla
// Cada slide = captura real de la plataforma como fondo + overlay + texto
//
// ── CÓMO AGREGAR TUS IMÁGENES ──────────────────────────────────────────
// 1. Coloca las capturas en: src/assets/images/landing/screenshots/
//    - slide-solicitudes.webp  (captura de la vista de solicitudes)
//    - slide-horas.webp        (captura del registro de horas)
//    - slide-dashboard.webp    (captura de cualquier dashboard)
// 2. Descomenta los imports de abajo y comenta/elimina PLACEHOLDER_IMG
// ────────────────────────────────────────────────────────────────────────

import { useState, useEffect, useCallback, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import './HeroCarousel.css'

// ── Importa tus imágenes reales aquí (descomenta cuando las tengas) ──
// import imgSolicitudes from '../../../../assets/images/landing/screenshots/slide-solicitudes.webp'
// import imgHoras       from '../../../../assets/images/landing/screenshots/slide-horas.webp'
// import imgDashboard   from '../../../../assets/images/landing/screenshots/slide-dashboard.webp'

// ── Placeholder mientras no tienes las imágenes reales ──
// Fondo sólido con gradiente — reemplaza con las importaciones de arriba
const PLACEHOLDER = null

const SLIDES = [
  {
    id: 'solicitudes',
    // img: imgSolicitudes,   ← descomenta cuando tengas la imagen
    img: PLACEHOLDER,
    placeholderLabel: 'CAPTURA: Vista de solicitudes de práctica',
    badge:    'Para estudiantes',
    title:    'Gestiona tus solicitudes\nde práctica en tiempo real',
    desc:     'Postula a ofertas, envía tu solicitud y sigue cada cambio de estado sin correos ni papelería.',
    ctaPrimary:   { label: 'Crear cuenta', to: '/register' },
    ctaSecondary: { label: 'Ver cómo funciona', hash: '#como-funciona' },
  },
  {
    id: 'horas',
    // img: imgHoras,         ← descomenta cuando tengas la imagen
    img: PLACEHOLDER,
    placeholderLabel: 'CAPTURA: Registro y progreso de horas',
    badge:    'Para estudiantes',
    title:    'Registra tus horas\ny visualiza tu avance',
    desc:     'Tu supervisor aprueba cada registro y ves en todo momento cuánto te falta para la meta.',
    ctaPrimary:   { label: 'Comenzar ahora', to: '/register' },
    ctaSecondary: { label: 'Iniciar sesión', to: '/login' },
  },
  {
    id: 'dashboard',
    // img: imgDashboard,     ← descomenta cuando tengas la imagen
    img: PLACEHOLDER,
    placeholderLabel: 'CAPTURA: Dashboard de coordinador o empresa',
    badge:    'Para coordinadores y empresas',
    title:    'Supervisión completa\ndel proceso de prácticas',
    desc:     'Convenios, seguimiento semanal, estudiantes en riesgo, reportes y constancias en un solo panel.',
    ctaPrimary:   { label: 'Registrar institución', to: '/register' },
    ctaSecondary: { label: 'Iniciar sesión',         to: '/login' },
  },
]

const INTERVAL_MS = 4000

const HeroCarousel = () => {
  const [current,   setCurrent]   = useState(0)
  const [paused,    setPaused]    = useState(false)
  const [animDir,   setAnimDir]   = useState('next') // 'next' | 'prev'
  const timerRef  = useRef(null)
  const total     = SLIDES.length

  const goTo = useCallback((index, dir = 'next') => {
    setAnimDir(dir)
    setCurrent(index)
  }, [])

  const next = useCallback(() => goTo((current + 1) % total, 'next'), [current, total, goTo])
  const prev = useCallback(() => goTo((current - 1 + total) % total, 'prev'), [current, total, goTo])

  /* Auto-avance */
  useEffect(() => {
    if (paused) return
    timerRef.current = setTimeout(next, INTERVAL_MS)
    return () => clearTimeout(timerRef.current)
  }, [current, paused, next])

  /* Navegación por teclado */
  useEffect(() => {
    const fn = (e) => {
      if (e.key === 'ArrowLeft')  prev()
      if (e.key === 'ArrowRight') next()
    }
    window.addEventListener('keydown', fn)
    return () => window.removeEventListener('keydown', fn)
  }, [next, prev])

  const slide = SLIDES[current]

  return (
    <section
      className="hero-carousel"
      aria-label="Presentación de EduTrack"
      aria-roledescription="carrusel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* ── Slides ── */}
      <div className="hero-carousel__track" aria-live="polite" aria-atomic="true">
        {SLIDES.map((s, i) => (
          <div
            key={s.id}
            className={`hero-carousel__slide${i === current ? ' hero-carousel__slide--active' : ''}`}
            aria-hidden={i !== current}
            role="group"
            aria-roledescription="diapositiva"
            aria-label={`Diapositiva ${i + 1} de ${total}: ${s.title.replace('\n', ' ')}`}
          >
            {/* Imagen de fondo / placeholder */}
            {s.img ? (
              <img
                src={s.img}
                alt=""
                className="hero-carousel__bg-img"
                aria-hidden="true"
                loading={i === 0 ? 'eager' : 'lazy'}
              />
            ) : (
              /* ── PLACEHOLDER — eliminar cuando tengas la imagen real ── */
              <div className="hero-carousel__placeholder" aria-hidden="true">
                <span className="hero-carousel__placeholder-label">{s.placeholderLabel}</span>
                <span className="hero-carousel__placeholder-hint">
                  Reemplaza con la captura real de la plataforma
                </span>
              </div>
            )}

            {/* Overlay oscuro para legibilidad */}
            <div className="hero-carousel__overlay" aria-hidden="true" />

            {/* Contenido del slide */}
            <div className="hero-carousel__content et-inner">
              <span className="hero-carousel__badge">{s.badge}</span>

              <h1 className="hero-carousel__title">
                {s.title.split('\n').map((line, j) => (
                  <span key={j} className={j === 1 ? 'hero-carousel__title-em' : ''}>
                    {line}{j === 0 ? <br /> : null}
                  </span>
                ))}
              </h1>

              <p className="hero-carousel__desc">{s.desc}</p>

              <div className="hero-carousel__ctas">
                <Link to={s.ctaPrimary.to} className="et-btn et-btn--primary">
                  {s.ctaPrimary.label}
                </Link>
                {s.ctaSecondary.to ? (
                  <Link to={s.ctaSecondary.to} className="et-btn et-btn--ghost-dark">
                    {s.ctaSecondary.label}
                  </Link>
                ) : (
                  <a href={s.ctaSecondary.hash} className="et-btn et-btn--ghost-dark">
                    {s.ctaSecondary.label}
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Flecha izquierda ── */}
      <button
        className="hero-carousel__arrow hero-carousel__arrow--prev"
        onClick={prev}
        aria-label="Diapositiva anterior"
      >
        <ChevronLeft size={22} />
      </button>

      {/* ── Flecha derecha ── */}
      <button
        className="hero-carousel__arrow hero-carousel__arrow--next"
        onClick={next}
        aria-label="Siguiente diapositiva"
      >
        <ChevronRight size={22} />
      </button>

      {/* ── Dots ── */}
      <div className="hero-carousel__dots" role="tablist" aria-label="Seleccionar diapositiva">
        {SLIDES.map((s, i) => (
          <button
            key={s.id}
            role="tab"
            aria-selected={i === current}
            aria-label={`Ir a diapositiva ${i + 1}`}
            className={`hero-carousel__dot${i === current ? ' hero-carousel__dot--active' : ''}`}
            onClick={() => goTo(i, i > current ? 'next' : 'prev')}
          />
        ))}
      </div>

      {/* ── Barra de progreso del slide activo ── */}
      {!paused && (
        <div className="hero-carousel__progress" aria-hidden="true">
          <div
            key={current}
            className="hero-carousel__progress-bar"
            style={{ animationDuration: `${INTERVAL_MS}ms` }}
          />
        </div>
      )}
    </section>
  )
}

export default HeroCarousel