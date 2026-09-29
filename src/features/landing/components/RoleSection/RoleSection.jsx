// src/features/landing/components/RoleSection/RoleSection.jsx
import { useState } from 'react'
import './RoleSection.css'

const roles = [
  {
    id: 'estudiante',
    label: 'Estudiante',
    tagline: 'Sigue tu proceso de práctica desde un solo lugar.',
    features: [
      { title: 'Solicitudes',       desc: 'Envía y consulta el estado de tus solicitudes de práctica en tiempo real.' },
      { title: 'Registro de horas', desc: 'Registra tus horas y visualiza el progreso acumulado hacia tu meta.' },
      { title: 'Documentos',        desc: 'Sube y gestiona cartas, informes y certificados de forma segura.' },
      { title: 'Evaluaciones',      desc: 'Accede a los resultados de evaluación de desempeño emitidos por la empresa.' },
      { title: 'Notificaciones',    desc: 'Recibe alertas sobre cambios de estado, vencimientos y mensajes.' },
      { title: 'Asistente IA',      desc: 'Consulta EduBot para revisar horas, solicitudes y documentos por chat.' },
    ],
    accentColor: '#2563eb',
  },
  {
    id: 'empresa',
    label: 'Empresa',
    tagline: 'Gestiona practicantes y convenios sin papelería.',
    features: [
      { title: 'Practicantes',      desc: 'Visualiza la lista de estudiantes asignados y su estado en cada proceso.' },
      { title: 'Evaluaciones',      desc: 'Completa evaluaciones de desempeño directamente en la plataforma.' },
      { title: 'Convenios',         desc: 'Accede a la información del convenio vigente con la institución académica.' },
      { title: 'Perfil de empresa', desc: 'Mantén actualizada la información organizacional visible para los actores.' },
      { title: 'Notificaciones',    desc: 'Recibe alertas sobre solicitudes, vencimientos y actualizaciones del sistema.' },
    ],
    accentColor: '#0d9488',
  },
  {
    id: 'coordinador',
    label: 'Coordinador',
    tagline: 'Supervisa y reporta todo el proceso académico.',
    features: [
      { title: 'Convenios',         desc: 'Administra convenios con empresas, fechas de vigencia y vencimientos próximos.' },
      { title: 'Solicitudes',       desc: 'Revisa, aprueba o rechaza solicitudes de práctica de los estudiantes.' },
      { title: 'Reportes',          desc: 'Genera reportes de avance, horas y estado general de los estudiantes.' },
      { title: 'Seguimiento',       desc: 'Identifica estudiantes en riesgo de no cumplir sus horas requeridas.' },
      { title: 'Notificaciones',    desc: 'Recibe alertas sobre convenios por vencer y actividad del sistema.' },
    ],
    accentColor: '#7c3aed',
  },
]

const RoleSection = () => {
  const [active, setActive] = useState('estudiante')
  const current = roles.find(r => r.id === active)

  return (
    <section className="roles-sec" id="roles" aria-labelledby="roles-title">
      <div className="roles-sec__inner">

        <header className="roles-sec__header">
          <p className="roles-sec__eyebrow">Un mismo sistema</p>
          <h2 className="roles-sec__title" id="roles-title">
            Tres actores, una plataforma
          </h2>
          <p className="roles-sec__sub">
            Cada rol tiene su propio espacio de trabajo adaptado al proceso que gestiona.
          </p>
        </header>

        {/* Tabs de rol */}
        <div className="roles-sec__tabs" role="tablist" aria-label="Seleccionar rol">
          {roles.map(r => (
            <button
              key={r.id}
              role="tab"
              aria-selected={active === r.id}
              aria-controls={`roles-panel-${r.id}`}
              id={`roles-tab-${r.id}`}
              className={`roles-sec__tab${active === r.id ? ' roles-sec__tab--active' : ''}`}
              onClick={() => setActive(r.id)}
              style={active === r.id ? { '--tab-accent': r.accentColor } : {}}
            >
              {r.label}
            </button>
          ))}
        </div>

        {/* Panel de contenido */}
        {roles.map(r => (
          <div
            key={r.id}
            role="tabpanel"
            id={`roles-panel-${r.id}`}
            aria-labelledby={`roles-tab-${r.id}`}
            hidden={active !== r.id}
            className="roles-sec__panel"
          >
            <p className="roles-sec__panel-tagline" style={{ color: r.accentColor }}>
              {r.tagline}
            </p>
            <ul className="roles-sec__features" aria-label={`Funcionalidades para ${r.label}`}>
              {r.features.map(f => (
                <li key={f.title} className="roles-sec__feature">
                  <span
                    className="roles-sec__feature-dot"
                    aria-hidden="true"
                    style={{ background: r.accentColor }}
                  />
                  <div>
                    <strong className="roles-sec__feature-title">{f.title}</strong>
                    <p className="roles-sec__feature-desc">{f.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}

      </div>
    </section>
  )
}

export default RoleSection