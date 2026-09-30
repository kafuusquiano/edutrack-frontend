// src/features/landing/components/HowItWorks/HowItWorks.jsx
import { Link } from 'react-router-dom'
import './HowItWorks.css'

const STEPS = [
  { n: '01', title: 'Crea tu cuenta',         desc: 'Regístrate como estudiante, empresa o coordinador. El sistema configura tu espacio según el rol.' },
  { n: '02', title: 'Completa tu perfil',      desc: 'Agrega tu carrera, ciclo y datos institucionales para personalizar el proceso.' },
  { n: '03', title: 'Gestiona solicitudes',    desc: 'Los estudiantes envían solicitudes de práctica. El coordinador las revisa y aprueba vinculando a la empresa.' },
  { n: '04', title: 'Registra horas y docs',   desc: 'Registra horas periódicamente y sube los documentos requeridos. El sistema lleva el acumulado.' },
  { n: '05', title: 'Evaluación y cierre',     desc: 'La empresa evalúa al practicante en la plataforma. El coordinador genera el reporte final de seguimiento.' },
]

const HowItWorks = () => (
  <section className="hiw" id="como-funciona" aria-labelledby="hiw-title">
    <div className="et-inner hiw__inner">
      <header className="hiw__header">
        <p className="et-eyebrow">Flujo de trabajo</p>
        <h2 className="et-section-title" id="hiw-title" style={{ color: 'var(--et-text)' }}>
          Cómo funciona EduTrack
        </h2>
        <p className="et-section-sub">
          Desde el registro hasta la evaluación final, todo el ciclo ocurre dentro de un único sistema.
        </p>
      </header>

      <ol className="hiw__steps" aria-label="Pasos del proceso de prácticas">
        {STEPS.map((s, i) => (
          <li key={s.n} className="hiw__step">
            <div className="hiw__step-num" aria-hidden="true">{s.n}</div>
            <div className="hiw__step-body">
              <h3 className="hiw__step-title">{s.title}</h3>
              <p className="hiw__step-desc">{s.desc}</p>
            </div>
            {i < STEPS.length - 1 && (
              <div className="hiw__connector" aria-hidden="true" />
            )}
          </li>
        ))}
      </ol>

      <div className="hiw__cta">
        <Link to="/register" className="et-btn et-btn--primary">Comenzar ahora</Link>
        <Link to="/login"    className="et-btn et-btn--ghost-light">Ya tengo cuenta</Link>
      </div>
    </div>
  </section>
)

export default HowItWorks