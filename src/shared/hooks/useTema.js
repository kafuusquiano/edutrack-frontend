// Tema elegido ('claro' | 'oscuro' | 'sistema') y cómo cambiarlo; todos los selectores quedan sincronizados.
import { useSyncExternalStore } from 'react'
import { guardarTema, leerTema, suscribirTema } from '../utils/tema'

const useTema = () => [useSyncExternalStore(suscribirTema, leerTema), guardarTema]

export default useTema
