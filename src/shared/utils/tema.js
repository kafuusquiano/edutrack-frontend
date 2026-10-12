// Tema de la interfaz: 'claro' (por defecto), 'oscuro' o 'sistema' (sigue al sistema operativo).
// Solo rige dentro del sistema (con sesión): MainLayout lo aplica al montarse y lo quita al salir, así la portada,
// el acceso y las páginas públicas quedan siempre en claro. Se aplica como <html data-tema="…">; colores en tokens.css.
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

export const guardarTema = (tema) => {
  try { localStorage.setItem(CLAVE, tema) } catch { /* se aplica igual en esta visita */ }
  aplicarTema(tema)
}

/** Lo usa MainLayout: aplica el tema guardado, lo sigue si es «sistema» y devuelve cómo quitarlo (vuelve a claro). */
export const activarTemaDelSistema = () => {
  aplicarTema()
  const alCambiar = () => { if (leerTema() === 'sistema') aplicarTema('sistema') }
  consultaOscuro?.addEventListener?.('change', alCambiar)
  return () => {
    consultaOscuro?.removeEventListener?.('change', alCambiar)
    delete document.documentElement.dataset.tema
  }
}
