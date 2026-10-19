// Idioma elegido ('es' | 'en') y cómo cambiarlo (selector de Configuración); useIdiomaActivo: el que rige ahora.
import { useSyncExternalStore } from 'react'
import { guardarIdioma, idiomaActivo, leerIdioma, suscribirActivo, suscribirPreferencia } from '../i18n'

const useIdioma = () => [useSyncExternalStore(suscribirPreferencia, leerIdioma), guardarIdioma]
export const useIdiomaActivo = () => useSyncExternalStore(suscribirActivo, idiomaActivo)

export default useIdioma
