// Aplica el idioma elegido SOLO dentro del sistema (con sesión y en una ruta privada); fuera, todo en español.
// Mismo criterio que TemaSegunSesion.
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useAuthContext } from '../../shared/sesion/AuthContext'
import { aplicarIdioma, leerIdioma } from '../../shared/i18n'
import useIdioma from '../../shared/hooks/useIdioma'
import { SECCIONES_PRIVADAS } from './TemaSegunSesion'

const IdiomaSegunSesion = () => {
  const { user } = useAuthContext()
  const { pathname } = useLocation()
  const [preferencia] = useIdioma()
  const dentro = Boolean(user) && SECCIONES_PRIVADAS.includes(pathname.split('/')[1])

  useEffect(() => { aplicarIdioma(dentro ? leerIdioma() : 'es') }, [dentro, preferencia])

  return null
}

export default IdiomaSegunSesion
