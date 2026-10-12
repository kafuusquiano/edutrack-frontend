// Aparición suave de las secciones al entrar en pantalla (IntersectionObserver, sin escuchar el scroll).
// Con movimiento reducido o sin soporte, todo se muestra desde el inicio.
import { useEffect } from 'react'

const useRevelar = (selector = '.lp-revelar') => {
  useEffect(() => {
    const elementos = [...document.querySelectorAll(selector)]
    const reducido = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reducido || !('IntersectionObserver' in window)) {
      elementos.forEach(el => el.classList.add('es-visible'))
      return undefined
    }
    const observador = new IntersectionObserver((entradas) => {
      entradas.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('es-visible'); observador.unobserve(e.target) }
      })
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 })
    elementos.forEach(el => observador.observe(el))
    return () => observador.disconnect()
  }, [selector])
}

export default useRevelar
