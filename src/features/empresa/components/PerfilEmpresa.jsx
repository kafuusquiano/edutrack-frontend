import { Mail, Building2, Briefcase } from 'lucide-react'
import { useAuthContext } from '../../../features/auth/AuthContext'
import '../../../assets/styles/dashboard.css'

const PerfilEmpresa = () => {
  const { user } = useAuthContext()
  const initial  = user?.nombre?.charAt(0).toUpperCase() || '?'

  return (
    <div className="perfil-mini">
      <div className="perfil-mini__avatar perfil-mini__avatar--green">{initial}</div>
      <div style={{ flex:1 }}>
        <p className="perfil-mini__name">{user?.nombre}</p>
        <p className="perfil-mini__email">
          <Mail size={12} style={{ display:'inline', marginRight:'.25rem', verticalAlign:'middle' }} />
          {user?.email}
        </p>
        <div className="perfil-mini__data">
          <div className="perfil-mini__field">
            <p className="perfil-mini__field-label">RUC</p>
            <p className="perfil-mini__field-val">{user?.ruc || '—'}</p>
          </div>
          <div className="perfil-mini__field">
            <p className="perfil-mini__field-label">Sector</p>
            <p className="perfil-mini__field-val">{user?.sector || '—'}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PerfilEmpresa