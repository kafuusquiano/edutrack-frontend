// Aparición suave de los bloques marcados con [data-aparecer] al entrar en pantalla (IntersectionObserver, sin
// escuchar el scroll). Los hijos con [data-aparecer-hijo] entran escalonados. Con «reducir movimiento» o sin
// soporte, todo se ve desde el inicio (el CSS solo oculta cuando el hook marcó la raíz con .con-aparicion).
import { useEffect } from 'react'

const useAparecer = (raiz) => {
  useEffect(() => {
    const el = raiz.current
    if (!el) return undefined
    const reducido = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reducido || !('IntersectionObserver' in window)) return undefined
    el.classList.add('con-aparicion')
    const bloques = [...el.querySelectorAll('[data-aparecer]')]
    const obs = new IntersectionObserver((entradas) => {
      entradas.forEach(e => {
        if (!e.isIntersecting) return
        e.target.classList.add('es-visible')
        obs.unobserve(e.target)
      })
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 })
    bloques.forEach(b => {
      b.querySelectorAll('[data-aparecer-hijo]').forEach((h, i) => h.style.setProperty('--i', i))
      obs.observe(b)
    })
    return () => { obs.disconnect(); el.classList.remove('con-aparicion') }
  }, [raiz])
}

export default useAparecer
