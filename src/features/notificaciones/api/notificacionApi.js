import axiosInstance from '../../../shared/api/axiosInstance'

export const getMisNotificaciones = () =>
  axiosInstance.get('/notificaciones')

export const contarNoLeidas = () =>
  axiosInstance.get('/notificaciones/no-leidas')

export const marcarLeida = (id) =>
  axiosInstance.patch(`/notificaciones/${id}/leer`)

export const marcarTodasLeidas = () =>
  axiosInstance.patch('/notificaciones/leer-todas')