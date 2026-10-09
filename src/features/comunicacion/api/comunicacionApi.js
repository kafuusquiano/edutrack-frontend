// comunicacionApi — adjuntos privados de avisos y mensajes
import axiosInstance from '../../../shared/api/axiosInstance'

// ── Adjuntos (privados: se piden con la sesión y se abren como blob) ──
export const getArchivoAdjunto = (id) => axiosInstance.get(`/adjuntos/${id}/archivo`, { responseType: 'blob' })
