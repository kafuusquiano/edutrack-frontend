// evaluacionApi
import axiosInstance from '../../../shared/api/axiosInstance'

export const createEvaluacion = (data) =>
  axiosInstance.post('/evaluaciones', data)