// src/features/landing/components/RoleSection/RoleSection.jsx
//
// Fotos por rol: guardar en src/assets/images/landing/roles/ (rol-estudiante.webp, rol-empresa.webp,
// rol-coordinador.webp) y descomentar los imports de abajo.
// TODO: REDISEÑO — mientras no haya fotos, la tarjeta muestra un bloque de color sin imagen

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
      'Postula a ofertas de tu carrera con tu CV',
      'Registra horas y ve tu avance con las horas aprobadas',
      'Presenta tu plan de prácticas y la bitácora semanal',
      'Conversa con tu empresa y coordinación desde el chat',
      'Recibe avisos y tareas con fecha en tu calendario',
      'Descarga tu constancia verificable al terminar',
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
      'Publica ofertas y revisa postulantes con su CV',
      'Invita supervisores y asígnales practicantes',
      'Aprueba horas, planes e informes semanales',
      'Evalúa el desempeño al cierre de la práctica',
      'Busca talento entre los estudiantes de la institución',
    ],
  },
  {
    id:    'coordinador',
    label: 'Coordinación',
    // img:   imgCoordinador,
    img:   null,
    alt:   'Coordinador académico universitario revisando documentos en su oficina',
    color: '#5b21b6',
    items: [
      'Aprueba solicitudes y administra convenios con alertas',
      'Sigue cada práctica: horas, plan, bitácora y documentos',
      'Detecta estudiantes en riesgo y su motivo',
      'Emite y anula constancias verificables',
      'Reportes por carrera y empresa con exportación',
      'El administrador gestiona usuarios y la institución',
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
        <p className="et-eyebrow">Cada actor, un espacio propio</p>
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