// cvApi — CV del estudiante y directorio de talento
import axiosInstance from '../../../shared/api/axiosInstance'

export const getMiCv = () => axiosInstance.get('/cv/mio')

export const subirCv = (archivo) => {
  const formData = new FormData()
  formData.append('archivo', archivo)
  return axiosInstance.post('/cv', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
}

export const eliminarCv       = ()        => axiosInstance.delete('/cv')
export const cambiarVisibilidadCv = (visible) => axiosInstance.patch('/cv/visibilidad', { visible })

// Archivo privado: se pide con la sesión y se abre como blob (ver utils/abrirArchivo)
export const getArchivoCv = (estudianteId) =>
  axiosInstance.get(`/cv/estudiante/${estudianteId}/archivo`, { responseType: 'blob' })

export const getTalento = () => axiosInstance.get('/cv/talento')
