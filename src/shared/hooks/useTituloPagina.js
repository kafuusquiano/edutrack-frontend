// Título de la pestaña del navegador: «Avisos · EduTrack» dentro del sistema y «EduTrack» en las páginas públicas.
// Así, con varias pestañas abiertas, se sabe cuál es cuál.
import { useEffect } from 'react'
import { tx } from '../i18n'
import { useIdiomaActivo } from './useIdioma'

const MARCA = 'EduTrack'

const useTituloPagina = (titulo) => {
  const idioma = useIdiomaActivo()
  useEffect(() => {
    document.title = titulo ? `${tx(titulo)} · ${MARCA}` : MARCA
  }, [titulo, idioma])
}

export default useTituloPagina
