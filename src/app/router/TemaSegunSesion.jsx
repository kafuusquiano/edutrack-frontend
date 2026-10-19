// Aplica el tema claro/oscuro SOLO dentro del sistema: con sesión iniciada y en una ruta privada (las de cada rol).
// En la portada, el acceso y las páginas públicas, y al cerrar sesión, se quita y todo queda en claro.
// Decide por la ruta y la sesión (no por el montaje de pantallas): no depende de qué pantalla se desmonta antes.
import { useEffect, useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useAuthContext } from '../../shared/sesion/AuthContext'
import { aplicarTema, quitarTema, seguirSistema } from '../../shared/utils/tema'

export const SECCIONES_PRIVADAS = ['estudiante', 'empresa', 'supervisor', 'coordinador', 'admin', 'plataforma']

const TemaSegunSesion = () => {
  const { user } = useAuthContext()
  const { pathname } = useLocation()
  const dentro = Boolean(user) && SECCIONES_PRIVADAS.includes(pathname.split('/')[1])

  useLayoutEffect(() => {
    if (dentro) aplicarTema()
    else quitarTema()
  }, [dentro])

  useEffect(() => (dentro ? seguirSistema() : undefined), [dentro])

  return null
}

export default TemaSegunSesion
