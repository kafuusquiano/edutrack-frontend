// src/features/landing/components/RoleSection/RoleSection.jsx
//
// ── CÓMO AGREGAR LAS FOTOS DE PERSONAS ──────────────────────────────────
// 1. Genera las imágenes con los prompts entregados (ChatGPT / DALL-E)
// 2. Guárdalas en: src/assets/images/landing/roles/
//    - rol-estudiante.webp
//    - rol-empresa.webp
//    - rol-coordinador.webp
// 3. Descomenta los imports de abajo
// ─────────────────────────────────────────────────────────────────────────

import './RoleSection.css'

// import imgEstudiante  from '../../../../assets/images/landing/roles/rol-estudiante.webp'
// import imgEmpresa     from '../../../../assets/images/landing/roles/rol-empresa.webp'
// import imgCoordinador from '../../../../assets/images/landing/roles/rol-coordinador.webp'

const ROLES = [
  {
    id:    'estudiante',
    label: 'Estudiante',
    // img:   imgEstudiante,
    img:   null,
    alt:   'Estudiante universitario trabajando con su laptop en una biblioteca',
    color: 'var(--et-accent)',
    items: [
      'Envía y sigue solicitudes de práctica en tiempo real',
      'Registra tus horas y visualiza el progreso acumulado',
      'Sube y gestiona documentos desde la plataforma',
      'Consulta evaluaciones de desempeño de la empresa',
      'Recibe notificaciones de cambios y vencimientos',
      'Accede a EduBot, el asistente IA de EduTrack',
    ],
  },
  {
    id:    'empresa',
    label: 'Empresa',
    // img:   imgEmpresa,
    img:   null,
    alt:   'Profesional de recursos humanos en oficina revisando información en laptop',
    color: 'var(--et-primary)',
    items: [
      'Supervisa el avance de tus practicantes asignados',
      'Completa evaluaciones de desempeño digitalmente',
      'Accede al convenio vigente con la institución académica',
      'Mantén actualizado el perfil de tu organización',
      'Recibe alertas sobre solicitudes y actualizaciones',
    ],
  },
  {
    id:    'coordinador',
    label: 'Coordinador',
    // img:   imgCoordinador,
    img:   null,
    alt:   'Coordinador académico universitario revisando documentos en su oficina',
    color: '#5b21b6',
    items: [
      'Administra convenios y alertas de vencimiento',
      'Revisa, aprueba o rechaza solicitudes de práctica',
      'Genera reportes de avance y exporta datos',
      'Identifica estudiantes en riesgo de no completar horas',
      'Recibe notificaciones del sistema en tiempo real',
    ],
  },
]

const RoleCard = ({ role }) => (
  <article className="role-card" aria-labelledby={`role-title-${role.id}`}>
    {/* Foto de persona */}
    <div className="role-card__img-wrap">
      {role.img ? (
        <img
          src={role.img}
          alt={role.alt}
          className="role-card__img"
          loading="lazy"
        />
      ) : (
        /* Placeholder hasta tener la imagen real */
        <div className="role-card__img-placeholder" aria-hidden="true">
          <span className="role-card__placeholder-text">
            Foto: {role.alt}
          </span>
        </div>
      )}
      <span
        className="role-card__label-badge"
        style={{ background: role.color }}
      >
        {role.label}
      </span>
    </div>

    {/* Funcionalidades */}
    <div className="role-card__body">
      <h3
        className="role-card__title"
        id={`role-title-${role.id}`}
        style={{ color: role.color }}
      >
        {role.label}
      </h3>
      <ul className="role-card__list" aria-label={`Funcionalidades para ${role.label}`}>
        {role.items.map(item => (
          <li key={item} className="role-card__item">
            <span className="role-card__item-dot" style={{ background: role.color }} aria-hidden="true" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  </article>
)

const RoleSection = () => (
  <section className="roles-sec" id="roles" aria-labelledby="roles-title">
    <div className="et-inner roles-sec__inner">
      <header className="roles-sec__header">
        <p className="et-eyebrow">Tres actores, un sistema</p>
        <h2 className="et-section-title" id="roles-title" style={{ color: 'var(--et-white)' }}>
          Diseñado para cada rol<br />del proceso
        </h2>
        <p className="et-section-sub" style={{ color: 'rgba(255,255,255,0.55)' }}>
          Cada actor tiene su propio espacio de trabajo con las herramientas que realmente necesita.
        </p>
      </header>
      <div className="roles-sec__grid">
        {ROLES.map(r => <RoleCard key={r.id} role={r} />)}
      </div>
    </div>
  </section>
)

export default RoleSection