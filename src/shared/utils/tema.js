// Tema de la interfaz: 'claro' (por defecto), 'oscuro' o 'sistema' (sigue al sistema operativo).
// Se guarda en este navegador y se aplica como <html data-tema="claro|oscuro">; los colores están en tokens.css.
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

/** Aplica el tema guardado y, con «sistema», lo sigue cuando el sistema operativo cambia. Se llama una vez al arrancar. */
export const iniciarTema = () => {
  aplicarTema()
  consultaOscuro?.addEventListener?.('change', () => { if (leerTema() === 'sistema') aplicarTema('sistema') })
}
