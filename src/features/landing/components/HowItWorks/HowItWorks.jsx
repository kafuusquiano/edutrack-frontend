// src/features/landing/components/HowItWorks/HowItWorks.jsx
import { Link } from 'react-router-dom'
import './HowItWorks.css'

const STEPS = [
  { n: '01', title: 'Crea tu cuenta',          desc: 'Estudiantes y empresas se registran con el código de su institución. La coordinación y los supervisores entran por invitación.' },
  { n: '02', title: 'Postula o publica',       desc: 'La empresa publica ofertas; el estudiante postula con su CV o envía su solicitud. La coordinación la aprueba con el convenio vigente.' },
  { n: '03', title: 'Plan y horas',            desc: 'El estudiante presenta su plan de prácticas y registra sus horas; el supervisor las revisa y aprueba.' },
  { n: '04', title: 'Seguimiento semanal',     desc: 'Bitácora semanal, chat por práctica, avisos y documentos en un mismo lugar para los tres actores.' },
  { n: '05', title: 'Evaluación y constancia', desc: 'La empresa evalúa al practicante y la coordinación emite la constancia verificable con código QR.' },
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