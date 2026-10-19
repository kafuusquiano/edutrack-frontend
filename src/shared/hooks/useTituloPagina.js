// Título de la pestaña del navegador: «Avisos · EduTrack» dentro del sistema y «EduTrack» en las páginas públicas.
// Así, con varias pestañas abiertas, se sabe cuál es cuál.
import { useEffect } from 'react'

const MARCA = 'EduTrack'

const useTituloPagina = (titulo) => {
  useEffect(() => {
    document.title = titulo ? `${titulo} · ${MARCA}` : MARCA
  }, [titulo])
}

export default useTituloPagina
