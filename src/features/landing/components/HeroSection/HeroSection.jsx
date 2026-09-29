// src/features/landing/components/HeroSection/HeroSection.jsx
import { Link } from 'react-router-dom'
import './HeroSection.css'

/* Tarjeta de estado flotante — construida con HTML/CSS puro */
const StatusCard = ({ label, value, accent }) => (
  <div className="hero-stat" data-accent={accent}>
    <span className="hero-stat__value">{value}</span>
    <span className="hero-stat__label">{label}</span>
  </div>
)

/* Indicador de flujo — representa el ecosistema de 3 actores */
const EcosystemDiagram = () => (
  <div className="hero-eco" aria-label="Ecosistema EduTrack: Estudiante, EduTrack y Empresa conectados" role="img">
    <div className="hero-eco__center">
      <span className="hero-eco__brand">ET</span>
    </div>
    <div className="hero-eco__node hero-eco__node--student">
      <span className="hero-eco__node-icon" aria-hidden="true">🎓</span>
      <span className="hero-eco__node-label">Estudiante</span>
    </div>
    <div className="hero-eco__node hero-eco__node--company">
      <span className="hero-eco__node-icon" aria-hidden="true">🏢</span>
      <span className="hero-eco__node-label">Empresa</span>
    </div>
    <div className="hero-eco__node hero-eco__node--coord">
      <span className="hero-eco__node-icon" aria-hidden="true">📋</span>
      <span className="hero-eco__node-label">Coordinador</span>
    </div>
    <svg className="hero-eco__lines" viewBox="0 0 240 240" aria-hidden="true">
      <line x1="120" y1="120" x2="120" y2="28"  className="hero-eco__line" />
      <line x1="120" y1="120" x2="212" y2="168" className="hero-eco__line" />
      <line x1="120" y1="120" x2="28"  y2="168" className="hero-eco__line" />
    </svg>
  </div>
)

const HeroSection = () => (
  <section className="hero-section" aria-labelledby="hero-title">
    <div className="hero-section__inner">

      {/* Columna de contenido */}
      <div className="hero-section__content">
        <p className="hero-section__eyebrow">Gestión de prácticas preprofesionales</p>

        <h1 className="hero-section__title" id="hero-title">
          El proceso de prácticas,<br />
          <span className="hero-section__title-em">organizado y trazable</span>
        </h1>

        <p className="hero-section__desc">
          EduTrack centraliza solicitudes, horas, documentos y evaluaciones
          para estudiantes, empresas y coordinadores académicos en un solo sistema digital.
        </p>

        <div className="hero-section__ctas">
          <Link to="/register" className="hero-section__btn hero-section__btn--primary">
            Crear cuenta gratuita
          </Link>
          <a href="#como-funciona" className="hero-section__btn hero-section__btn--ghost">
            Ver cómo funciona
          </a>
        </div>

        <div className="hero-section__stats" role="list">
          <StatusCard label="Roles integrados"      value="3"    accent="blue"  />
          <StatusCard label="Gestión 100% digital"  value="✓"    accent="green" />
          <StatusCard label="Asistente IA incluido" value="IA"   accent="indigo" />
        </div>
      </div>

      {/* Columna visual */}
      <div className="hero-section__visual" aria-hidden="true">
        <EcosystemDiagram />
        <div className="hero-section__cards">
          <div className="hero-section__preview-card">
            <div className="hero-section__preview-row">
              <span className="hero-section__preview-dot hero-section__preview-dot--green" />
              <span className="hero-section__preview-text">Solicitud aprobada</span>
            </div>
            <div className="hero-section__preview-row">
              <span className="hero-section__preview-dot hero-section__preview-dot--blue" />
              <span className="hero-section__preview-text">Horas: 240 / 480</span>
            </div>
            <div className="hero-section__preview-row">
              <span className="hero-section__preview-dot hero-section__preview-dot--amber" />
              <span className="hero-section__preview-text">Documento pendiente</span>
            </div>
          </div>
        </div>
      </div>

    </div>

    {/* Separador visual hacia la siguiente sección */}
    <div className="hero-section__bottom-fade" aria-hidden="true" />
  </section>
)

export default HeroSection