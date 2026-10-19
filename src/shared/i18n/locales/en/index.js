// Inglés: diccionario español → inglés, un archivo por área. Se descarga solo al elegir English.
import comun from './comun'

import cuenta from './cuenta'
import estudiante from './estudiante'
import empresa from './empresa'
export default { ...empresa, ...estudiante, ...cuenta, ...comun }
