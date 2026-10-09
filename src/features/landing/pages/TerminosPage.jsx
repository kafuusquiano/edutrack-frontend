// src/features/landing/pages/TerminosPage.jsx
import { LandingNavbar, LandingFooter } from './LandingPage'
import '../../../shared/styles/landing-tokens.css'
import './TerminosPage.css'

/*
  AVISO LEGAL:
  Placeholders que deben completarse con datos reales:
  [RAZÓN SOCIAL], [RUC], [DOMICILIO], [CORREO LEGAL], [FECHA]
*/

const sections = [
  {
    id: 'aceptacion',
    title: '1. Aceptación de los términos',
    content: `
      Al acceder y utilizar EduTrack, usted acepta quedar vinculado por estos Términos de Uso
      y por nuestra Política de Privacidad. Si no está de acuerdo con alguna de las condiciones
      aquí establecidas, debe abstenerse de usar la plataforma.
    `,
  },
  {
    id: 'servicio',
    title: '2. Descripción del servicio',
    content: `
      EduTrack es una plataforma digital para la gestión y seguimiento de prácticas
      preprofesionales que conecta a estudiantes, empresas y coordinadores académicos.
      El servicio incluye la gestión de solicitudes, registro de horas, administración
      de documentos, evaluaciones de desempeño, convenios académicos, notificaciones
      y reportes de seguimiento.
    `,
  },
  {
    id: 'cuentas',
    title: '3. Cuentas de usuario',
    content: 'Al crear una cuenta en EduTrack:',
    list: [
      'Usted es responsable de mantener la confidencialidad de sus credenciales de acceso.',
      'Debe notificar de inmediato a [CORREO LEGAL] cualquier uso no autorizado de su cuenta.',
      'EduTrack no será responsable de pérdidas derivadas del uso no autorizado de su cuenta cuando el usuario no haya notificado el incidente a tiempo.',
      'Cada cuenta corresponde a un único usuario; no está permitido ceder o compartir credenciales.',
    ],
  },
  {
    id: 'uso-aceptable',
    title: '4. Uso aceptable',
    content: 'El usuario se compromete a no:',
    list: [
      'Proporcionar información falsa o engañosa al registrarse o al operar en la plataforma.',
      'Intentar acceder a cuentas, datos o áreas del sistema para las que no cuenta con autorización.',
      'Interferir en el funcionamiento normal del servicio o en los sistemas técnicos de EduTrack.',
      'Usar la plataforma con fines ilegales o no relacionados con el proceso de prácticas preprofesionales.',
      'Cargar contenido que viole derechos de terceros o que sea dañino, ofensivo o contrario a la ley.',
    ],
  },
  {
    id: 'contenido',
    title: '5. Contenido del usuario',
    content: `
      Los documentos, registros de horas y demás datos que el usuario suba a EduTrack son
      de su propiedad o de la institución correspondiente. Al cargarlos, el usuario otorga
      a EduTrack una licencia limitada, no exclusiva y no transferible para procesarlos y
      mostrarlos dentro de la plataforma con el único fin de prestar el servicio contratado.
      EduTrack no utiliza el contenido del usuario con fines distintos a los descritos.
    `,
  },
  {
    id: 'disponibilidad',
    title: '6. Disponibilidad del servicio',
    content: `
      EduTrack procurará mantener el servicio disponible de forma continua, pero no garantiza
      una disponibilidad del 100 %. Podrán realizarse interrupciones programadas para tareas
      de mantenimiento, que se comunicarán con la anticipación posible. EduTrack no será
      responsable por daños derivados de interrupciones del servicio fuera de su control.
    `,
  },
  {
    id: 'modificaciones',
    title: '7. Modificaciones a los términos',
    content: `
      EduTrack se reserva el derecho de actualizar estos Términos de Uso en cualquier momento.
      Los cambios serán notificados por correo electrónico a los usuarios registrados y entrarán
      en vigencia 15 días calendario después de su publicación. El uso continuado de la plataforma
      tras dicho plazo implica la aceptación de los nuevos términos.
    `,
  },
  {
    id: 'ley',
    title: '8. Ley aplicable y jurisdicción',
    content: `
      Estos Términos de Uso se rigen por las leyes de la República del Perú. Cualquier
      controversia derivada de su interpretación o aplicación será resuelta por los juzgados
      y tribunales competentes de la ciudad de Lima, Perú, con renuncia expresa a cualquier
      otro fuero que pudiera corresponder.
    `,
  },
  {
    id: 'contacto',
    title: '9. Contacto',
    content: `
      Para consultas sobre estos Términos de Uso, puede escribir a [CORREO LEGAL] o usar el
      formulario disponible en la página de Contacto de EduTrack.
    `,
  },
]

const TerminosPage = () => (
  <div className="landing-root terminos-page">
    <LandingNavbar />
    <main className="terminos-page__body">
      <header className="legal-header">
        <h1 className="legal-header__title">Términos de Uso</h1>
        <p className="legal-header__date">
          Vigentes desde: <strong>[FECHA DE ACTUALIZACIÓN]</strong>
        </p>
        <p className="legal-header__intro">
          Lea atentamente estos términos antes de usar EduTrack. Al acceder a la plataforma,
          usted acepta las condiciones aquí descritas.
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
        </section>
      ))}
    </main>
    <LandingFooter />
  </div>
)

export default TerminosPage