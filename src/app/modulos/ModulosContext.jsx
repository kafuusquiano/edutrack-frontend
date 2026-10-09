// Módulos opcionales activos en esta instalación (GET /api/public/modulos; ver app.modulos.* en el backend).
// Mientras carga o si la consulta falla se consideran todos activos: el backend igual responde 404 si están
// apagados, así que ocultarlos aquí es solo para no mostrar opciones que no funcionarían.
import { createContext, useContext, useEffect, useState } from 'react'
import axiosInstance from '../../shared/api/axiosInstance'

const ModulosContext = createContext({})

export const ModulosProvider = ({ children }) => {
  const [modulos, setModulos] = useState({})

  useEffect(() => {
    axiosInstance.get('/public/modulos')
      .then(res => setModulos(res.data?.data || {}))
      .catch(() => setModulos({}))
  }, [])

  return <ModulosContext.Provider value={modulos}>{children}</ModulosContext.Provider>
}

/** true salvo que el backend haya apagado ese módulo explícitamente */
export const useModuloActivo = () => {
  const modulos = useContext(ModulosContext)
  return (modulo) => !modulo || modulos[modulo] !== false
}
