import MainLayout from '../../../components/layout/MainLayout'
import { useAuthContext } from '../../auth/AuthContext'
import { useAuth } from '../../auth/hooks/useAuth'
import { Mail, Building2, Briefcase, LogOut } from 'lucide-react'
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

const PerfilEmpresaPage = () => {
  const { user }   = useAuthContext()
  const { logout } = useAuth()
  const initials   = user?.nombre
    ? user.nombre.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase()
    : '?'

  return (
    <MainLayout title="Perfil de Empresa">
      <div className="perfil-page">
        <div className="perfil-page__card">
          <div className="perfil-page__avatar perfil-page__avatar--green">{initials}</div>
          <h2 className="perfil-page__name">{user?.nombre}</h2>
          <span className="perfil-page__badge perfil-page__badge--green">Empresa</span>
        </div>
        <div className="perfil-page__data">
          <InfoRow icon={Mail}      label="Correo electrónico" value={user?.email}  />
          <InfoRow icon={Building2} label="RUC"                value={user?.ruc}    />
          <InfoRow icon={Briefcase} label="Sector"             value={user?.sector} />
        </div>
        <button className="perfil-page__logout" onClick={logout}>
          <LogOut size={15} /> Cerrar sesión
        </button>
      </div>
    </MainLayout>
  )
}

export default PerfilEmpresaPage