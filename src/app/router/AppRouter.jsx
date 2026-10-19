// src/app/router/AppRouter.jsx
// Recorre la tabla de rutas (rutas.jsx). Cada pantalla va dentro del límite de error de su feature; las
// privadas exigen sesión y rol (PrivateRoute) y, si son de un módulo opcional apagado, llevan al inicio.
import { Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import PrivateRoute from './PrivateRoute'
import TemaSegunSesion from './TemaSegunSesion'
import IdiomaSegunSesion from './IdiomaSegunSesion'
import { useIdiomaActivo } from '../../shared/hooks/useIdioma'
import PrecargaPantallas from './PrecargaPantallas'
import { RUTAS_PUBLICAS, RUTAS_PRIVADAS } from './rutas'
import LimiteDeError from '../../shared/components/LimiteDeError/LimiteDeError'
import Loader from '../../shared/components/Loader/Loader'
import { useAuthContext } from '../../shared/sesion/AuthContext'
import { rutaInicio } from '../../config/rutasPorRol'
import { useModuloActivo } from '../modulos/ModulosContext'

const ConLimite = ({ feature, children }) => {
  const { user } = useAuthContext()
  return <LimiteDeError feature={feature} inicio={user ? rutaInicio(user.rol) : '/'}>{children}</LimiteDeError>
}

const SiModuloActivo = ({ modulo, children }) => {
  const { user } = useAuthContext()
  const activo = useModuloActivo()
  return activo(modulo) ? children : <Navigate to={rutaInicio(user?.rol)} replace />
}

// Al cambiar el idioma activo, las pantallas se vuelven a montar con los textos nuevos (key de Routes)
const AppRouter = () => {
  const idioma = useIdiomaActivo()
  return (
  <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
    <TemaSegunSesion />
    <IdiomaSegunSesion />
    <PrecargaPantallas />
    {/* Mientras se descarga el código de una feature (primera visita) */}
    <Suspense fallback={<Loader fullScreen />}>
    <Routes key={idioma}>
      {RUTAS_PUBLICAS.map(({ path, Pagina, feature }) => (
        <Route key={path} path={path} element={<ConLimite feature={feature}><Pagina /></ConLimite>} />
      ))}

      {RUTAS_PRIVADAS.map(({ path, Pagina, feature, roles, modulo }) => (
        <Route key={path} path={path} element={
          <ConLimite feature={feature}>
            <PrivateRoute rolesPermitidos={roles}>
              <SiModuloActivo modulo={modulo}><Pagina /></SiModuloActivo>
            </PrivateRoute>
          </ConLimite>
        } />
      ))}

      {/* Cualquier ruta desconocida → Landing */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </Suspense>
  </BrowserRouter>
  )
}

export default AppRouter
