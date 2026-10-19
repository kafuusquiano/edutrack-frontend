// Zona de subpantallas del layout con sesión (ver MainLayout y shared/ui/Dialogo).
// Los formularios se dibujan dentro del área de contenido, en el lugar de la pantalla (que se oculta sin perder su
// estado); las confirmaciones, como un panel arriba del contenido mientras la pantalla queda inactiva.
import { createContext, useContext } from 'react'

export const SubpantallaContext = createContext(null)

/** { zona: Element | null, titulo: string, abrir: (tipo: 'sub' | 'panel') => cerrar } o null fuera del layout */
export const useSubpantalla = () => useContext(SubpantallaContext)
