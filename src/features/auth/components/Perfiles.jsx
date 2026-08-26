import MainLayout from '../../../components/layout/MainLayout'
import { useAuthContext } from '../AuthContext'
import { useAuth } from '../hooks/useAuth'
import { Mail, BookOpen, Hash, GraduationCap, LogOut, Mail as MailIcon, ShieldCheck, Building2, Briefcase } from 'lucide-react'
import '../../../assets/styles/perfil.css'

const InfoRow = ({ icon: Icon, label, value }) => (
  <div className="perfil__row">
    <div className="perfil__row-icon"><Icon size={15} /></div>
    <div>
      <div className="perfil__row-label">{label}</div>
      <div className="perfil__row-value">{value || '—'}</div>
    </div>
  </div>
)

export const PerfilEstudiantePage = () => {
  const { user }   = useAuthContext()
  const { logout } = useAuth()
  const initials   = user?.nombre
    ? user.nombre.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : '?'

  return (
    <MainLayout title="Mi Perfil">
      <div className="perfil">
        <div className="perfil__card">
          <div className="perfil__avatar perfil__avatar--estudiante">{initials}</div>
          <div className="perfil__nombre">{user?.nombre}</div>
          <span className="perfil__badge perfil__badge--estudiante">Estudiante</span>
        </div>
        <div className="perfil__data">
          <InfoRow icon={Mail}          label="Correo"  value={user?.email}   />
          <InfoRow icon={BookOpen}      label="Carrera" value={user?.carrera} />
          <InfoRow icon={Hash}          label="Ciclo"   value={user?.ciclo ? `${user.ciclo}° ciclo` : null} />
          <InfoRow icon={GraduationCap} label="Rol"     value="Estudiante"   />
        </div>
        <button className="perfil__logout" onClick={logout}>
          <LogOut size={15} /> Cerrar sesión
        </button>
      </div>
    </MainLayout>
  )
}

export const PerfilEmpresaPage = () => {
  const { user }   = useAuthContext()
  const { logout } = useAuth()
  const initials   = user?.nombre
    ? user.nombre.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : '?'

  return (
    <MainLayout title="Perfil de Empresa">
      <div className="perfil">
        <div className="perfil__card">
          <div className="perfil__avatar perfil__avatar--empresa">{initials}</div>
          <div className="perfil__nombre">{user?.nombre}</div>
          <span className="perfil__badge perfil__badge--empresa">Empresa</span>
        </div>
        <div className="perfil__data">
          <InfoRow icon={MailIcon}   label="Correo"  value={user?.email}  />
          <InfoRow icon={Building2}  label="RUC"     value={user?.ruc}    />
          <InfoRow icon={Briefcase}  label="Sector"  value={user?.sector} />
        </div>
        <button className="perfil__logout" onClick={logout}>
          <LogOut size={15} /> Cerrar sesión
        </button>
      </div>
    </MainLayout>
  )
}

export const PerfilCoordinadorPage = () => {
  const { user }   = useAuthContext()
  const { logout } = useAuth()
  const initials   = user?.nombre
    ? user.nombre.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : '?'

  return (
    <MainLayout title="Mi Perfil">
      <div className="perfil">
        <div className="perfil__card">
          <div className="perfil__avatar perfil__avatar--coordinador">{initials}</div>
          <div className="perfil__nombre">{user?.nombre}</div>
          <span className="perfil__badge perfil__badge--coordinador">Coordinador</span>
        </div>
        <div className="perfil__data">
          <InfoRow icon={MailIcon}    label="Correo" value={user?.email} />
          <InfoRow icon={ShieldCheck} label="Rol"    value="Coordinador" />
        </div>
        <button className="perfil__logout" onClick={logout}>
          <LogOut size={15} /> Cerrar sesión
        </button>
      </div>
    </MainLayout>
  )
}