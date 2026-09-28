// src/features/landing/pages/PrivacidadPage.jsx
import { LandingNavbar, LandingFooter } from '../LandingPage'
import './PrivacidadPage.css'

const PrivacidadPage = () => (
  <div className="privacy-page">
    <LandingNavbar />
    <div className="privacy-page__body">
      <h1 className="privacy-page__title">Política de Privacidad</h1>
      <p className="privacy-page__date">Última actualización: enero de 2026</p>

      <div className="privacy-section">
        <h2>1. Información que recopilamos</h2>
        <p>
          Recopilamos información que usted nos proporciona directamente al registrarse,
          incluyendo nombre completo, correo electrónico, institución educativa, carrera
          y ciclo académico. También recopilamos datos de uso del sistema: solicitudes
          enviadas, horas registradas y documentos subidos.
        </p>
      </div>

      <div className="privacy-section">
        <h2>2. Uso de la información</h2>
        <p>La información recopilada se utiliza para:</p>
        <ul>
          <li>Gestionar el proceso de prácticas preprofesionales</li>
          <li>Enviar notificaciones sobre el estado de sus solicitudes</li>
          <li>Generar reportes académicos para coordinadores</li>
          <li>Mejorar la experiencia de uso de la plataforma</li>
        </ul>
      </div>

      <div className="privacy-section">
        <h2>3. Compartición de datos</h2>
        <p>
          No vendemos ni compartimos su información personal con terceros con fines
          comerciales. Los datos pueden ser compartidos entre los roles involucrados
          en el proceso (estudiante, empresa, coordinador) en la medida necesaria
          para gestionar las prácticas.
        </p>
      </div>

      <div className="privacy-section">
        <h2>4. Seguridad</h2>
        <p>
          Implementamos medidas de seguridad técnicas y organizativas para proteger
          su información, incluyendo cifrado de contraseñas, autenticación en dos
          pasos opcional y conexiones HTTPS en todas las comunicaciones.
        </p>
      </div>

      <div className="privacy-section">
        <h2>5. Sus derechos</h2>
        <p>
          Usted tiene derecho a acceder, rectificar o eliminar su información personal
          en cualquier momento. Para ejercer estos derechos, contáctenos a través de{' '}
          <a href="mailto:soporte@edutrack.pe" className="privacy-link">
            soporte@edutrack.pe
          </a>.
        </p>
      </div>

      <div className="privacy-section" id="cookies">
        <h2>6. Política de Cookies</h2>
        <p>
          EduTrack utiliza cookies estrictamente necesarias para el funcionamiento
          de la sesión de usuario y la seguridad de la plataforma. No utilizamos
          cookies de seguimiento publicitario ni compartimos datos de navegación
          con terceros.
        </p>
        <p>
          Puede configurar su navegador para rechazar cookies, aunque esto puede
          afectar el funcionamiento de algunas partes de la plataforma, como el
          mantenimiento de su sesión iniciada.
        </p>
        <p>Los tipos de cookies que usamos son:</p>
        <ul>
          <li><strong>Sesión:</strong> mantienen su sesión activa mientras usa la plataforma</li>
          <li><strong>Seguridad:</strong> protegen contra ataques CSRF y accesos no autorizados</li>
          <li><strong>Preferencias:</strong> recuerdan configuraciones básicas de interfaz</li>
        </ul>
      </div>

      <div className="privacy-section">
        <h2>7. Contacto</h2>
        <p>
          Si tiene preguntas sobre esta política, puede escribirnos a{' '}
          <a href="mailto:soporte@edutrack.pe" className="privacy-link">
            soporte@edutrack.pe
          </a>{' '}
          o usar el formulario en nuestra{' '}
          <a href="/contacto" className="privacy-link">página de contacto</a>.
        </p>
      </div>
    </div>
    <LandingFooter />
  </div>
)

export default PrivacidadPage