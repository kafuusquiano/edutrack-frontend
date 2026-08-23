// reporteApi
import axiosInstance from './axiosInstance'

export const getKPIs              = () => axiosInstance.get('/reportes/kpis')
export const getEstudiantesRiesgo = () => axiosInstance.get('/reportes/estudiantes-riesgo')
export const exportarReporte      = () => axiosInstance.get('/reportes/exportar', {
  responseType: 'blob'
})