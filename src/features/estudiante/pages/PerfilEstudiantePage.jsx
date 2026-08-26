import MainLayout from '../../../components/layout/MainLayout'
import { useAuthContext } from '../../auth/AuthContext'
import { useAuth } from '../../auth/hooks/useAuth'
import { GraduationCap, Mail, BookOpen, Hash, LogOut } from 'lucide-react'
import '../../../assets/styles/dashboard.css'

const InfoRow = ({ icon: Icon, label, value }) => (
  <div className="info-row">
    <div className="info-row__icon"><Icon size={15} /></div>
    <div>
      <p className="info-row__label">{label}</p>
      <p className="info-row__val">{value || '—'}</p>
    </div>
  </div>
)

const PerfilEstudiantePage = () => {
  const { user }   = useAuthContext()
  const { logout } = useAuth()
  const initials   = user?.nombre
    ? user.nombre.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase()
    : '?'

  return (
    <MainLayout title="Mi Perfil">
      <div className="perfil-page">
        <div className="perfil-page__card">
          <div className="perfil-page__avatar perfil-page__avatar--blue">{initials}</div>
          <h2 className="perfil-page__name">{user?.nombre}</h2>
          <span className="perfil-page__badge perfil-page__badge--blue">Estudiante</span>
        </div>
        <div className="perfil-page__data">
          <InfoRow icon={Mail}          label="Correo electrónico" value={user?.email}   />
          <InfoRow icon={BookOpen}      label="Carrera"            value={user?.carrera} />
          <InfoRow icon={Hash}          label="Ciclo"              value={user?.ciclo ? `${user.ciclo}° ciclo` : null} />
          <InfoRow icon={GraduationCap} label="Rol"                value="Estudiante"    />
        </div>
        <button className="perfil-page__logout" onClick={logout}>
          <LogOut size={15} /> Cerrar sesión
        </button>
      </div>
    </MainLayout>
  )
}

export default PerfilEstudiantePage