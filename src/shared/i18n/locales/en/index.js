// Inglés: diccionario español → inglés, un archivo por área. Se descarga solo al elegir English.
import comun from './comun'

import cuenta from './cuenta'
import estudiante from './estudiante'
import empresa from './empresa'
import seguimiento from './seguimiento'
import coordinacion from './coordinacion'
import comunicacion from './comunicacion'
export default { ...comunicacion, ...coordinacion, ...seguimiento, ...empresa, ...estudiante, ...cuenta, ...comun }
