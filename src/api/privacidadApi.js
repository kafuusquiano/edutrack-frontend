// privacidadApi — derechos ARCO del titular
import axiosInstance from './axiosInstance'

export const descargarMisDatos = () => axiosInstance.get('/privacidad/mis-datos', { responseType: 'blob' })
export const pedirCodigoEliminacion = () => axiosInstance.post('/privacidad/eliminar-cuenta/codigo')
export const eliminarMiCuenta = (codigo) => axiosInstance.post('/privacidad/eliminar-cuenta', { codigo })
