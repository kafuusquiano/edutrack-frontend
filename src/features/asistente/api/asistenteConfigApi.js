import axiosInstance from '../../../shared/api/axiosInstance'

export const getAsistenteConfig = () =>
  axiosInstance.get('/asistente/config')

export const updateAsistenteConfig = (config) =>
  axiosInstance.put('/asistente/config', config)