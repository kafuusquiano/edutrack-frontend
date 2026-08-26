import { Mail } from 'lucide-react'
import { useAuthContext } from '../../../features/auth/AuthContext'
import '../../../assets/styles/dashboard.css'

const PerfilEstudiante = () => {
  const { user } = useAuthContext()
  const initial  = user?.nombre?.charAt(0).toUpperCase() || '?'

  return (
    <div className="perfil-mini">
      <div className="perfil-mini__avatar perfil-mini__avatar--blue">{initial}</div>
      <div style={{ flex:1 }}>
        <p className="perfil-mini__name">{user?.nombre}</p>
        <p className="perfil-mini__email">
          <Mail size={12} style={{ display:'inline', marginRight:'.25rem', verticalAlign:'middle' }} />
          {user?.email}
        </p>
        <div className="perfil-mini__data">
          <div className="perfil-mini__field">
            <p className="perfil-mini__field-label">Carrera</p>
            <p className="perfil-mini__field-val">{user?.carrera || '—'}</p>
          </div>
          <div className="perfil-mini__field">
            <p className="perfil-mini__field-label">Ciclo</p>
            <p className="perfil-mini__field-val">{user?.ciclo || '—'}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PerfilEstudiante
