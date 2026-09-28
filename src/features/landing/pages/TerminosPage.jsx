// src/features/landing/pages/TerminosPage.jsx
import { LandingNavbar, LandingFooter } from '../LandingPage'
import './TerminosPage.css'

const TerminosPage = () => (
  <div className="terminos-page">
    <LandingNavbar />
    <div className="terminos-page__body">
      <h1 className="terminos-page__title">Términos de Uso</h1>
      <p className="terminos-page__date">Vigentes desde enero de 2026</p>

      <div className="terminos-section">
        <h2>1. Aceptación de los términos</h2>
        <p>
          Al acceder y usar EduTrack, usted acepta quedar vinculado por estos Términos
          de Uso. Si no está de acuerdo con alguna parte, no podrá usar la plataforma.
        </p>
      </div>

      <div className="terminos-section">
        <h2>2. Descripción del servicio</h2>
        <p>
          EduTrack es una plataforma de gestión de prácticas preprofesionales que
          conecta estudiantes, empresas y coordinadores académicos para digitalizar
          y simplificar el proceso completo de principio a fin.
        </p>
      </div>

      <div className="terminos-section">
        <h2>3. Cuentas de usuario</h2>
        <p>
          Usted es responsable de mantener la confidencialidad de su cuenta y contraseña.
          Notifique inmediatamente cualquier uso no autorizado a{' '}
          <a href="mailto:soporte@edutrack.pe" className="terminos-link">
            soporte@edutrack.pe
          </a>.
          {' '}EduTrack no será responsable de pérdidas derivadas del uso no autorizado de
          su cuenta.
        </p>
      </div>

      <div className="terminos-section">
        <h2>4. Uso aceptable</h2>
        <p>Usted se compromete a no:</p>
        <ul>
          <li>Proporcionar información falsa al registrarse o usar el sistema</li>
          <li>Intentar acceder a cuentas o datos de otros usuarios</li>
          <li>Usar la plataforma para actividades ilegales o no autorizadas</li>
          <li>Interferir con el funcionamiento normal del sistema</li>
        </ul>
      </div>

      <div className="terminos-section">
        <h2>5. Contenido del usuario</h2>
        <p>
          Los documentos, registros y datos que suba a EduTrack son de su propiedad.
          Al subirlos, otorga a EduTrack una licencia limitada para procesarlos y
          mostrarlos dentro de la plataforma con el fin de prestar el servicio.
        </p>
      </div>

      <div className="terminos-section">
        <h2>6. Modificaciones</h2>
        <p>
          EduTrack se reserva el derecho de modificar estos términos en cualquier momento.
          Los cambios serán notificados por correo electrónico y entrarán en vigencia
          15 días después de su publicación.
        </p>
      </div>

      <div className="terminos-section">
        <h2>7. Ley aplicable</h2>
        <p>
          Estos términos se rigen por las leyes de la República del Perú. Cualquier
          disputa será resuelta en los tribunales competentes de Lima.
        </p>
      </div>
    </div>
    <LandingFooter />
  </div>
)

export default TerminosPage