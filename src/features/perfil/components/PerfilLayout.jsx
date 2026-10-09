// Estructura de toda página de perfil: tarjeta a la izquierda, secciones (children) a la derecha
import MainLayout from '../../../shared/layout/MainLayout'
import TarjetaPerfil from './TarjetaPerfil'
import { PerfilProvider } from '../context/PerfilContext'
import '../styles/Perfil.css'

const PerfilLayout = ({ titulo, avatarClass, badgeClass, badgeLabel, children }) => (
  <MainLayout title={titulo}>
    <PerfilProvider>
      <div className="perfil">
        <TarjetaPerfil avatarClass={avatarClass} badgeClass={badgeClass} badgeLabel={badgeLabel} />
        <div className="perfil__content">
          {children}
        </div>
      </div>
    </PerfilProvider>
  </MainLayout>
)

export default PerfilLayout
