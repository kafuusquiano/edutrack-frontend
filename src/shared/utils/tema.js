// Tema de la interfaz: 'claro' (por defecto), 'oscuro' o 'sistema' (sigue al sistema operativo).
// Solo rige dentro del sistema: con sesión iniciada y en una ruta privada (ver app/router/TemaSegunSesion.jsx);
// la portada, el acceso y las páginas públicas quedan siempre en claro, también tras cerrar sesión. Se aplica como <html data-tema="…">; colores en tokens.css.
const CLAVE = 'edutrack-tema'
export const TEMAS = ['claro', 'oscuro', 'sistema']

const consultaOscuro = typeof window !== 'undefined' && window.matchMedia
  ? window.matchMedia('(prefers-color-scheme: dark)')
  : null

export const leerTema = () => {
  try {
    const t = localStorage.getItem(CLAVE)
    return TEMAS.includes(t) ? t : 'claro'
  } catch {
    return 'claro'   // modo privado o almacenamiento bloqueado
  }
}

const resolver = (tema) => (tema === 'sistema' ? (consultaOscuro?.matches ? 'oscuro' : 'claro') : tema)

export const aplicarTema = (tema = leerTema()) => {
  document.documentElement.dataset.tema = resolver(tema)
}

// Quien muestra el tema elegido (Configuración, pie del sistema) se entera al cambiarlo desde otro sitio
const oyentes = new Set()
export const suscribirTema = (fn) => { oyentes.add(fn); return () => oyentes.delete(fn) }

export const guardarTema = (tema) => {
  try { localStorage.setItem(CLAVE, tema) } catch { /* se aplica igual en esta visita */ }
  aplicarTema(tema)
  oyentes.forEach(fn => fn())
}

export const quitarTema = () => { delete document.documentElement.dataset.tema }

/** Sigue el cambio del sistema operativo cuando el tema es «sistema» (solo mientras haya sesión). */
export const seguirSistema = () => {
  const alCambiar = () => { if (leerTema() === 'sistema') aplicarTema('sistema') }
  consultaOscuro?.addEventListener?.('change', alCambiar)
  return () => consultaOscuro?.removeEventListener?.('change', alCambiar)
}
