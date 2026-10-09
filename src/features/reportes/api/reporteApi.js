// reporteApi
import axiosInstance from '../../../shared/api/axiosInstance'

export const getKPIs              = () => axiosInstance.get('/reportes/kpis')
export const getEstudiantesRiesgo = () => axiosInstance.get('/reportes/estudiantes-riesgo')
export const exportarReporte      = () => axiosInstance.get('/reportes/exportar', {
  responseType: 'blob'
})

export const getReportePorCarrera = () => axiosInstance.get('/reportes/por-carrera')
export const getReportePorEmpresa = () => axiosInstance.get('/reportes/por-empresa')
