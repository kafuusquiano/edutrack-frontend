// src/features/landing/components/HowItWorks/HowItWorks.jsx
import { Link } from 'react-router-dom'
import './HowItWorks.css'

const steps = [
  {
    n: '01',
    title: 'Crea tu cuenta',
    desc: 'Regístrate como estudiante, empresa o coordinador. El sistema adapta la experiencia según tu rol desde el primer acceso.',
  },
  {
    n: '02',
    title: 'Completa tu perfil',
    desc: 'Los estudiantes indican su carrera y ciclo. Las empresas configuran su perfil organizacional. Los coordinadores asocian su institución.',
  },
  {
    n: '03',
    title: 'Gestiona solicitudes',
    desc: 'Los estudiantes envían solicitudes de práctica. El coordinador las revisa y aprueba. La empresa queda vinculada mediante un convenio.',
  },
  {
    n: '04',
    title: 'Registra horas y documentos',
    desc: 'Los estudiantes registran horas periódicamente y suben los documentos requeridos. El sistema lleva el conteo acumulado.',
  },
  {
    n: '05',
    title: 'Evaluación y cierre',
    desc: 'Al finalizar el período, la empresa evalúa al practicante directamente en la plataforma. El coordinador accede a los reportes finales.',
  },
]

const HowItWorks = () => (
  <section className="hiw" id="como-funciona" aria-labelledby="hiw-title">
    <div className="hiw__inner">

      <header className="hiw__header">
        <p className="hiw__eyebrow">Flujo de trabajo</p>
        <h2 className="hiw__title" id="hiw-title">Cómo funciona EduTrack</h2>
        <p className="hiw__sub">
          Desde el registro hasta la evaluación final, todo el proceso ocurre dentro de un único sistema.
        </p>
      </header>

      <ol className="hiw__list" aria-label="Pasos del proceso">
        {steps.map((s, i) => (
          <li key={s.n} className="hiw__step">
            <div className="hiw__step-num" aria-hidden="true">{s.n}</div>
            <div className="hiw__step-body">
              <h3 className="hiw__step-title">{s.title}</h3>
              <p className="hiw__step-desc">{s.desc}</p>
            </div>
            {i < steps.length - 1 && (
              <div className="hiw__connector" aria-hidden="true" />
            )}
          </li>
        ))}
      </ol>

      <div className="hiw__cta">
        <Link to="/register" className="hiw__btn">Comenzar ahora</Link>
      </div>

    </div>
  </section>
)

export default HowItWorks