// src/features/landing/pages/PrivacidadPage.jsx
// LandingNavbar y LandingFooter se importan desde LandingPage que los re-exporta.
// Las páginas legales no necesitan modificar sus imports gracias a ese re-export.
import { LandingNavbar, LandingFooter } from '../LandingPage'
import '../landing-tokens.css'
import './PrivacidadPage.css'

/*
  AVISO LEGAL:
  Esta política de privacidad usa placeholders para datos que deben ser
  completados con información real del responsable del tratamiento:
  [RAZÓN SOCIAL], [RUC], [DOMICILIO], [CORREO LEGAL], [FECHA]

  La normativa peruana de referencia es la Ley N.° 29733 —
  Ley de Protección de Datos Personales — y su Reglamento (D.S. 003-2013-JUS).
  Verificar vigencia y aplicabilidad antes de publicar.
*/

const sections = [
  {
    id: 'responsable',
    title: '1. Responsable del tratamiento',
    content: `
      El responsable del tratamiento de los datos personales recabados a través de EduTrack es
      [RAZÓN SOCIAL], identificada con RUC N.° [RUC], con domicilio en [DOMICILIO], Lima, Perú.
      Para consultas relacionadas con el tratamiento de sus datos, puede escribir a [CORREO LEGAL].
    `,
  },
  {
    id: 'datos',
    title: '2. Datos que recopilamos',
    content: `
      Recopilamos únicamente la información necesaria para prestar el servicio:
    `,
    list: [
      'Datos de identificación: nombre completo y correo electrónico.',
      'Datos académicos: institución, carrera y ciclo (solo estudiantes).',
      'Datos organizacionales: nombre de empresa y área de contacto (solo empresas).',
      'Datos de uso: solicitudes enviadas, horas registradas, documentos subidos y registros de actividad en la plataforma.',
    ],
  },
  {
    id: 'finalidad',
    title: '3. Finalidad del tratamiento',
    content: 'Sus datos se utilizan exclusivamente para:',
    list: [
      'Gestionar el proceso de prácticas preprofesionales entre estudiantes, empresas y coordinadores.',
      'Enviar notificaciones sobre el estado de solicitudes y vencimientos de convenios.',
      'Generar reportes de seguimiento para coordinadores académicos.',
      'Mantener la seguridad e integridad de la plataforma.',
    ],
  },
  {
    id: 'comparticion',
    title: '4. Compartición de datos',
    content: `
      EduTrack no vende ni cede datos personales a terceros con fines comerciales ni publicitarios.
      Los datos son compartidos entre los actores del mismo proceso de práctica (estudiante, empresa
      y coordinador) en la medida estrictamente necesaria para ejecutar dicho proceso.
      No se realizan transferencias internacionales de datos.
    `,
  },
  {
    id: 'conservacion',
    title: '5. Plazo de conservación',
    content: `
      Los datos se conservan mientras el usuario mantenga una cuenta activa en EduTrack y,
      una vez desactivada la cuenta, durante el plazo que exija la normativa aplicable o
      que sea razonable para atender reclamaciones. Transcurrido ese plazo, los datos
      son eliminados o anonimizados.
    `,
  },
  {
    id: 'seguridad',
    title: '6. Seguridad de la información',
    content: `
      EduTrack aplica medidas técnicas y organizativas proporcionales al nivel de riesgo:
    `,
    list: [
      'Cifrado de contraseñas mediante algoritmos de hash seguros.',
      'Autenticación en dos pasos disponible para todos los usuarios.',
      'Transmisión de datos cifrada mediante HTTPS.',
      'Acceso a datos restringido por rol dentro del sistema.',
    ],
  },
  {
    id: 'derechos',
    title: '7. Derechos del titular de datos',
    content: `
      De conformidad con la normativa peruana aplicable, usted tiene derecho a acceder,
      rectificar, cancelar u oponerse al tratamiento de sus datos personales.
      Para ejercer cualquiera de estos derechos, puede:
    `,
    list: [
      'Escribir al correo [CORREO LEGAL] indicando el derecho que desea ejercer.',
      'Usar el formulario disponible en la página de contacto de EduTrack.',
    ],
    note: 'EduTrack dará respuesta dentro del plazo establecido por la normativa aplicable.',
  },
  {
    id: 'cookies',
    title: '8. Cookies y almacenamiento local',
    content: `
      EduTrack utiliza almacenamiento local (localStorage) para mantener la sesión activa
      del usuario autenticado. No se utilizan cookies de seguimiento publicitario ni
      se comparten datos de navegación con terceros para fines de publicidad.
      Los tipos de almacenamiento utilizados son:
    `,
    list: [
      'Sesión: token de autenticación para mantener el acceso durante la sesión.',
      'Preferencias: configuraciones básicas de interfaz.',
    ],
    note: 'Puede limpiar el almacenamiento local desde la configuración de su navegador, lo que cerrará la sesión activa.',
  },
  {
    id: 'modificaciones',
    title: '9. Modificaciones a esta política',
    content: `
      EduTrack puede actualizar esta Política de Privacidad para reflejar cambios en el
      servicio o en la normativa aplicable. Las modificaciones relevantes serán comunicadas
      por correo electrónico a los usuarios registrados con un mínimo de 15 días de anticipación.
      La versión vigente siempre estará disponible en esta página.
    `,
  },
  {
    id: 'contacto',
    title: '10. Contacto',
    content: `
      Para cualquier consulta relacionada con el tratamiento de sus datos personales:
    `,
    list: [
      'Correo: [CORREO LEGAL]',
      'Formulario: disponible en la página de Contacto de EduTrack.',
    ],
  },
]

const PrivacidadPage = () => (
  <div className="landing-root privacy-page">
    <LandingNavbar />
    <main className="privacy-page__body">
      <header className="legal-header">
        <h1 className="legal-header__title">Política de Privacidad</h1>
        <p className="legal-header__date">
          Última actualización: <strong>[FECHA DE ACTUALIZACIÓN]</strong>
        </p>
        <p className="legal-header__intro">
          EduTrack respeta su privacidad. Esta política explica qué datos recopilamos,
          con qué finalidad y cómo los protegemos.
        </p>
      </header>

      <div className="legal-toc" aria-label="Índice de contenidos">
        <p className="legal-toc__title">Contenido</p>
        <ol className="legal-toc__list">
          {sections.map(s => (
            <li key={s.id}>
              <a href={`#${s.id}`} className="legal-toc__link">{s.title}</a>
            </li>
          ))}
        </ol>
      </div>

      {sections.map(s => (
        <section key={s.id} id={s.id} className="legal-section">
          <h2 className="legal-section__title">{s.title}</h2>
          {s.content && <p className="legal-section__text">{s.content.trim()}</p>}
          {s.list && (
            <ul className="legal-section__list">
              {s.list.map(item => <li key={item}>{item}</li>)}
            </ul>
          )}
          {s.note && <p className="legal-section__note">{s.note}</p>}
        </section>
      ))}
    </main>
    <LandingFooter />
  </div>
)

export default PrivacidadPage