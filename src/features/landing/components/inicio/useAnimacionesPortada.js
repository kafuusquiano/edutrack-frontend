// Movimiento de la portada: scroll suave (Lenis) y escenas ligadas al scroll (GSAP + ScrollTrigger).
// Todo vive dentro de gsap.matchMedia: con «reducir movimiento» no se crea nada y la página queda estática y completa;
// en el celular no se fijan secciones (solo apariciones suaves). Al desmontar se revierte todo.
// También lleva a las secciones (#como-funciona, #partes, #funcionalidades): al entrar con el enlace y al pulsar los
// enlaces de la barra, contando el espacio que añaden las escenas fijas y la altura de la barra.
import { useLayoutEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

// Las escenas fijas empiezan bajo la barra pública (68 px, ver publico.css)
const ALTO_BARRA = 68
const BAJO_BARRA = `top ${ALTO_BARRA}px`

const CONDICIONES = {
  movimiento: '(prefers-reduced-motion: no-preference)',
  ancho: '(min-width: 1024px)',
  medio: '(min-width: 768px)',
}

const useAnimacionesPortada = (raiz) => {
  useLayoutEffect(() => {
    const el = raiz.current
    if (!el) return undefined
    const mm = gsap.matchMedia()
    let lenisActual = null

    // Bajar a una sección: con Lenis si está activo; si no, con el scroll nativo
    const irA = (id, inmediato = false) => {
      const destino = id && document.getElementById(id)
      if (!destino) return false
      // La barra mide 68 px en escritorio y 60 px en el celular
      const barra = document.querySelector('.pub-nav')?.offsetHeight || ALTO_BARRA
      if (lenisActual) lenisActual.scrollTo(destino, { offset: -barra, immediate: inmediato, duration: 1.2 })
      else {
        const y = destino.getBoundingClientRect().top + window.scrollY - barra
        window.scrollTo({ top: y, behavior: inmediato ? 'auto' : 'smooth' })
      }
      return true
    }

    // Enlaces a secciones de esta página («#partes» o «/#partes»), en la barra, el menú móvil o el pie
    const alPulsar = (e) => {
      const enlace = e.target.closest?.('a[href^="#"], a[href^="/#"]')
      if (!enlace || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return
      const id = enlace.getAttribute('href').split('#')[1]
      if (!id || !document.getElementById(id)) return
      e.preventDefault()
      window.history.replaceState(null, '', `#${id}`)
      // Dos cuadros: deja que el menú móvil se cierre y libere el scroll antes de moverse
      requestAnimationFrame(() => requestAnimationFrame(() => irA(id)))
    }
    document.addEventListener('click', alPulsar)
    // Atrás / adelante del navegador entre secciones: el salto nativo dejaría la sección bajo la barra
    const alCambiarHash = () => irA(window.location.hash.slice(1), true)
    window.addEventListener('hashchange', alCambiarHash)

    mm.add(CONDICIONES, (ctx) => {
      const { movimiento, ancho, medio } = ctx.conditions
      if (!movimiento) return undefined
      const q = gsap.utils.selector(el)

      // ── Scroll suave: Lenis mueve el scroll nativo y ScrollTrigger lee cada cuadro ──
      const lenis = new Lenis({ lerp: 0.11 })
      lenisActual = lenis
      lenis.on('scroll', ScrollTrigger.update)
      const alCuadro = (t) => lenis.raf(t * 1000)
      gsap.ticker.add(alCuadro)
      gsap.ticker.lagSmoothing(0)

      // ── 1. Portada: el marco crece a pantalla completa y se convierte en «EDUTRACK» con la foto dentro ──
      const portada = q('.lx-portada')[0]
      if (portada && medio) {
        portada.classList.add('es-animada')
        // El marco empieza justo debajo del texto (se mide: el titular cambia de alto según la pantalla)
        const escena = q('.lx-portada__escena')[0]
        const texto = q('.lx-portada__texto')[0]
        const margen = () => Math.max(20, escena.clientWidth * 0.05)
        const arriba = () => Math.min(texto.offsetTop + texto.offsetHeight + 28, escena.clientHeight * 0.62)
        gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: portada, start: BAJO_BARRA, end: '+=170%', scrub: 0.6, pin: true, anticipatePin: 1, invalidateOnRefresh: true },
        })
          .to(q('.lx-portada__texto'), { yPercent: -35, autoAlpha: 0, duration: 0.35 }, 0)
          .fromTo(q('.lx-portada__marco'),
            { clipPath: () => `inset(${arriba()}px ${margen()}px ${margen()}px ${margen()}px round 28px)` },
            { clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: 0.5 }, 0)
          .fromTo(q('.lx-portada__foto'), { scale: 1.22 }, { scale: 1, duration: 0.6 }, 0)
          .to(q('.lx-portada__marco'), { autoAlpha: 0, duration: 0.25 }, 0.62)
          .fromTo(q('.lx-portada__marca .lx-marca'), { scale: 1.7, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.35 }, 0.58)
          .fromTo(q('.lx-portada__marca-pie'), { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.2 }, 0.8)
      }

      // ── 2. Manifiesto: cada palabra pasa de tenue a marino según avanza el scroll ──
      const palabras = q('.lx-manifiesto__palabra')
      if (palabras.length) {
        gsap.fromTo(palabras, { opacity: 0.16 }, {
          opacity: 1, stagger: 0.08, ease: 'none',
          scrollTrigger: { trigger: q('.lx-manifiesto')[0], start: 'top 75%', end: 'bottom 55%', scrub: true },
        })
      }

      // ── 3. Fotos que entran en perspectiva ──
      q('.lx-perspectiva__foto').forEach((foto, i) => {
        gsap.fromTo(foto,
          { rotateY: i % 2 ? -38 : 38, rotateX: 12, z: -260, yPercent: 30, autoAlpha: 0 },
          {
            rotateY: 0, rotateX: 0, z: 0, yPercent: 0, autoAlpha: 1, ease: 'power2.out',
            scrollTrigger: { trigger: foto, start: 'top 95%', end: 'top 45%', scrub: 0.8 },
          })
      })

      // ── 4. Las tres partes: la fila que pasa por el centro se «enciende» (foto, eco y descripción) ──
      q('.lx-parte').forEach((fila) => {
        ScrollTrigger.create({
          trigger: fila, start: 'top 62%', end: 'bottom 38%',
          toggleClass: { targets: fila, className: 'es-activa' },
        })
      })

      // ── 5. Cómo funciona: los pasos avanzan en horizontal mientras la sección queda fija ──
      const pasos = q('.lx-pasos')[0]
      const pista = q('.lx-pasos__pista')[0]
      if (pasos && pista && ancho) {
        pasos.classList.add('es-horizontal')
        const recorrido = () => Math.max(0, pista.scrollWidth - pasos.clientWidth)
        gsap.to(pista, {
          x: () => -recorrido(), ease: 'none',
          scrollTrigger: {
            trigger: pasos, start: BAJO_BARRA, end: () => `+=${recorrido()}`, scrub: 0.6, pin: true,
            anticipatePin: 1, invalidateOnRefresh: true,
          },
        })
        gsap.fromTo(q('.lx-pasos__avance span'), { scaleX: 0 }, {
          scaleX: 1, ease: 'none',
          scrollTrigger: { trigger: pasos, start: BAJO_BARRA, end: () => `+=${recorrido()}`, scrub: true, invalidateOnRefresh: true },
        })
      }

      // ── Apariciones suaves de títulos y bloques ──
      q('[data-revelar]').forEach((bloque) => {
        gsap.from(bloque, {
          y: 48, autoAlpha: 0, duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: bloque, start: 'top 88%', once: true },
        })
      })

      // ── Recortes inclinados de la constancia con parallax ──
      q('.lx-constancia__recorte').forEach((r, i) => {
        gsap.fromTo(r, { yPercent: i ? 18 : -8 }, {
          yPercent: i ? -12 : 10, ease: 'none',
          scrollTrigger: { trigger: q('.lx-constancia')[0], start: 'top bottom', end: 'bottom top', scrub: true },
        })
      })

      // Las imágenes diferidas cambian la altura: recalcular cuando terminen de cargar
      const recalcular = () => ScrollTrigger.refresh()
      window.addEventListener('load', recalcular)

      return () => {
        lenisActual = null
        window.removeEventListener('load', recalcular)
        portada?.classList.remove('es-animada')
        pasos?.classList.remove('es-horizontal')
        gsap.ticker.remove(alCuadro)
        lenis.destroy()
      }
    })

    // Entrada con enlace a una sección (/#funcionalidades): esperar a que las escenas fijas midan su espacio
    const hash = window.location.hash.slice(1)
    // Se repite tras cargar imágenes y fuentes: el navegador y el recálculo de las escenas mueven el scroll
    const esperas = hash ? [60, 450, 1100].map(ms => setTimeout(() => { if (ms === 60) ScrollTrigger.refresh(); irA(hash, true) }, ms)) : []

    return () => {
      esperas.forEach(clearTimeout)
      document.removeEventListener('click', alPulsar)
      window.removeEventListener('hashchange', alCambiarHash)
      mm.revert()
    }
  }, [raiz])
}

export default useAnimacionesPortada
