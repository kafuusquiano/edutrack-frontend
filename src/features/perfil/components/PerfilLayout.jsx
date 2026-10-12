// Estructura de toda página de perfil: credencial a la izquierda, secciones (children) a la derecha
import MainLayout from '../../../shared/layout/MainLayout'
import { EncabezadoPagina } from '../../../shared/ui'
import TarjetaPerfil from './TarjetaPerfil'
import { PerfilProvider } from '../context/PerfilContext'
import '../styles/Perfil.css'

const PerfilLayout = ({ titulo, rol, etiqueta, children }) => (
  <MainLayout title={titulo}>
    <PerfilProvider>
      <div className="pf">
        <EncabezadoPagina titulo={titulo} descripcion="Tus datos en EduTrack. Los ven tu institución y las partes de tus prácticas." />
        <div className="pf-cuerpo">
          <TarjetaPerfil rol={rol} etiqueta={etiqueta} />
          <div className="pf-secciones">{children}</div>
        </div>
      </div>
    </PerfilProvider>
  </MainLayout>
)

export default PerfilLayout
