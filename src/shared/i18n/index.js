// Idioma de la interfaz del sistema: español (por defecto) o inglés.
// Las claves son el propio texto en español: t('Solicitudes') devuelve «Solicitudes» en español aunque no haya
// entrada, y el diccionario inglés (locales/en) traduce de español a inglés. Así el español no puede romperse.
// Solo rige dentro del sistema (con sesión y en una ruta privada, ver app/router/IdiomaSegunSesion.jsx); la
// portada, el acceso y las páginas públicas quedan en español. Los textos que llegan del backend (errores,
// notificaciones, EduBot) siguen en español.
// Se usa como función, no como hook: al cambiar el idioma activo AppRouter vuelve a montar las pantallas.
import i18next from 'i18next'
import ES from './locales/es'

const CLAVE = 'edutrack-idioma'
export const IDIOMAS = ['es', 'en']

i18next.init({
  lng: 'es', fallbackLng: false, initImmediate: false,
  keySeparator: false, nsSeparator: false,        // las claves son frases con puntos y dos puntos
  interpolation: { escapeValue: false },          // React ya escapa
  returnEmptyString: false,
  resources: { es: { translation: ES } },
})

/** Texto en el idioma activo. `vars` admite variables ({{nombre}}) y `count` para plurales. */
export const t = (texto, vars) => i18next.t(texto, { defaultValue: texto, ...vars })

/** Para componentes compartidos: traduce una prop si es texto (los nodos de React y los números quedan igual). */
export const tx = (v) => (typeof v === 'string' ? t(v) : v)

/** Idioma elegido por la persona (se guarda en este navegador). */
export const leerIdioma = () => {
  try {
    const v = localStorage.getItem(CLAVE)
    return IDIOMAS.includes(v) ? v : 'es'
  } catch {
    return 'es'   // modo privado o almacenamiento bloqueado
  }
}

// Quien muestra el idioma (selector, rutas) se entera de los cambios
const oyentesPreferencia = new Set()
const oyentesActivo = new Set()
const avisar = (oyentes) => oyentes.forEach(fn => fn())
export const suscribirPreferencia = (fn) => { oyentesPreferencia.add(fn); return () => oyentesPreferencia.delete(fn) }
export const suscribirActivo = (fn) => { oyentesActivo.add(fn); return () => oyentesActivo.delete(fn) }

let activo = 'es'
export const idiomaActivo = () => activo

// El inglés se descarga solo si alguien lo usa
let cargaIngles = null
const cargarIngles = () => {
  cargaIngles ??= import('./locales/en').then(m => { i18next.addResourceBundle('en', 'translation', m.default) })
  return cargaIngles
}
if (leerIdioma() === 'en') cargarIngles()

/** Aplica un idioma a la interfaz (sin guardarlo). */
export const aplicarIdioma = async (idioma) => {
  if (idioma === 'en') await cargarIngles()
  await i18next.changeLanguage(idioma)
  if (activo === idioma) return
  activo = idioma
  document.documentElement.lang = idioma
  avisar(oyentesActivo)
}

/** Guarda la elección y la aplica. */
export const guardarIdioma = (idioma) => {
  try { localStorage.setItem(CLAVE, idioma) } catch { /* se aplica igual en esta visita */ }
  avisar(oyentesPreferencia)
  return aplicarIdioma(idioma)
}

/** Configuración regional para fechas y números según el idioma activo. */
export const localeActual = () => (activo === 'en' ? 'en-US' : 'es-PE')
