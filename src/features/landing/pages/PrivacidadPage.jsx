// src/features/landing/pages/PrivacidadPage.jsx
// LandingNavbar y LandingFooter se importan desde LandingPage que los re-exporta.
// Las páginas legales no necesitan modificar sus imports gracias a ese re-export.
import { LandingNavbar, LandingFooter } from './LandingPage'
import '../../../shared/styles/landing-tokens.css'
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
      Cuando EduTrack se presta a una institución educativa, esa institución decide sobre los datos
      de sus estudiantes y EduTrack los trata por su encargo.
    `,
  },
  {
    id: 'datos',
    title: '2. Datos que recopilamos',
    content: `
      Recopilamos únicamente la información necesaria para prestar el servicio:
    `,
    list: [
      'Datos de identificación: nombre completo, correo electrónico y, si la sube, foto de perfil.',
      'Datos académicos: institución, carrera y ciclo (solo estudiantes).',
      'Datos organizacionales: nombre de la empresa, RUC, sector y datos de contacto (solo empresas).',
      'Currículum (CV): el archivo que el estudiante decide subir. Solo las empresas de su institución pueden verlo, y únicamente si el estudiante lo autoriza o si postuló a esa empresa.',
      'Datos de la práctica: solicitudes, horas registradas, evaluaciones y documentos (carta de presentación, convenio, informe final).',
      'Comunicaciones: avisos recibidos, mensajes del chat de cada práctica y los archivos adjuntos a ellos.',
      'Formulario de contacto: nombre, correo, asunto y mensaje de quien nos escribe.',
      'Datos técnicos y de seguridad: registros de actividad, dirección IP y fecha de los accesos, usados para proteger las cuentas.',
    ],
  },
  {
    id: 'finalidad',
    title: '3. Finalidad del tratamiento',
    content: 'Sus datos se utilizan exclusivamente para:',
    list: [
      'Gestionar el proceso de prácticas preprofesionales entre estudiantes, empresas y coordinadores.',
      'Permitir la comunicación entre el estudiante, su coordinación y su empresa (avisos y chat de la práctica).',
      'Enviar notificaciones y correos sobre solicitudes, documentos pedidos, mensajes sin leer y vencimientos de convenios.',
      'Generar reportes de seguimiento para coordinadores académicos.',
      'Responder las consultas enviadas por el formulario de contacto.',
      'Mantener la seguridad de la plataforma: limitar intentos de acceso y detectar usos indebidos.',
    ],
  },
  {
    id: 'comparticion',
    title: '4. Quién puede ver sus datos',
    content: `
      EduTrack no vende ni cede datos personales a terceros con fines comerciales ni publicitarios.
      Cada institución solo ve los datos de sus propios usuarios. Dentro de una práctica, los datos se
      comparten solo con quienes participan en ella y en la medida necesaria:
    `,
    list: [
      'El chat de cada práctica tiene dos conversaciones separadas: la del estudiante con su coordinación y la del estudiante con su empresa y su supervisor. La empresa no puede leer la conversación con la coordinación.',
      'Los avisos y sus archivos solo los ven quien los envió y los estudiantes que los recibieron.',
      'Los documentos y archivos adjuntos se guardan de forma privada: no tienen enlaces públicos y solo se pueden abrir con una sesión autorizada.',
    ],
  },
  {
    id: 'proveedores',
    title: '5. Proveedores que tratan datos por encargo',
    content: `
      Para funcionar, EduTrack se apoya en proveedores que tratan datos en nuestro nombre y con
      medidas de seguridad propias. Algunos están fuera del Perú, por lo que existe transferencia
      internacional de datos, realizada solo para prestar el servicio:
    `,
    list: [
      'Alojamiento de la aplicación y la base de datos: Railway y Vercel (Estados Unidos).',
      'Almacenamiento privado de archivos (CV, documentos, adjuntos): Cloudinary (Estados Unidos).',
      'Inicio de sesión con Google y envío de correos: Google (Estados Unidos).',
      'Asistente de inteligencia artificial EduBot (solo estudiantes, si lo usan): Google Gemini (Estados Unidos). Recibe las preguntas que el estudiante le escribe.',
    ],
  },
  {
    id: 'conservacion',
    title: '6. Plazo de conservación',
    content: `
      Los datos se conservan mientras el usuario mantenga una cuenta activa en EduTrack y,
      una vez desactivada la cuenta, durante el plazo que exija la normativa aplicable o
      que sea razonable para atender reclamaciones. Además, EduTrack elimina de forma automática:
    `,
    list: [
      'Las conversaciones de una práctica, con sus archivos, un año después de su último mensaje si la práctica ya terminó.',
      'Los avisos y sus archivos, un año después de enviados.',
      'Las notificaciones ya leídas, seis meses después.',
      'Las cuentas registradas que nunca verificaron su correo, a los siete días.',
    ],
    note: 'Transcurridos los plazos, los datos se eliminan o anonimizan, incluidos los archivos guardados en el almacenamiento.',
  },
  {
    id: 'seguridad',
    title: '7. Seguridad de la información',
    content: `
      EduTrack aplica medidas técnicas y organizativas proporcionales al nivel de riesgo:
    `,
    list: [
      'Contraseñas cifradas mediante algoritmos de hash seguros y requisitos de contraseña robusta.',
      'Autenticación en dos pasos disponible para todos los usuarios.',
      'Límite de intentos de inicio de sesión y de códigos de verificación para impedir ataques de fuerza bruta.',
      'Cierre de todas las sesiones abiertas al cambiar o recuperar la contraseña.',
      'Transmisión de datos cifrada mediante HTTPS.',
      'Acceso a datos restringido por rol y por institución dentro del sistema.',
      'Archivos privados verificados por su contenido real (no solo por su extensión).',
    ],
  },
  {
    id: 'derechos',
    title: '8. Derechos del titular de datos',
    content: `
      De conformidad con la Ley N.° 29733, Ley de Protección de Datos Personales, usted tiene derecho
      a acceder, rectificar, cancelar u oponerse al tratamiento de sus datos personales.
      Para ejercer cualquiera de estos derechos, puede:
    `,
    list: [
      'Acceso: desde Configuración → Privacidad y datos puede descargar una copia de sus datos personales en cualquier momento.',
      'Rectificación: puede corregir sus datos desde su perfil.',
      'Cancelación: desde Configuración → Privacidad y datos puede eliminar su cuenta. Sus datos personales (nombre, correo, foto y CV) se borran; los registros académicos de sus prácticas los conserva su institución de forma anónima durante los plazos indicados.',
      'Oposición: puede ocultar su CV a las empresas en cualquier momento.',
      'También puede escribir al correo [CORREO LEGAL] o usar el formulario de la página de contacto de EduTrack.',
    ],
    note: 'EduTrack dará respuesta dentro del plazo establecido por la normativa aplicable. Si no está conforme con la respuesta, puede acudir a la Autoridad Nacional de Protección de Datos Personales.',
  },
  {
    id: 'cookies',
    title: '9. Cookies y almacenamiento local',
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
    title: '10. Modificaciones a esta política',
    content: `
      EduTrack puede actualizar esta Política de Privacidad para reflejar cambios en el
      servicio o en la normativa aplicable. Las modificaciones relevantes serán comunicadas
      por correo electrónico a los usuarios registrados con un mínimo de 15 días de anticipación.
      La versión vigente siempre estará disponible en esta página.
    `,
  },
  {
    id: 'contacto',
    title: '11. Contacto',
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