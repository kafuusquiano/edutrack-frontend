// Voz de EduBot: único lugar donde se configura. El estudiante elige la voz en el selector de EduBot y puede cambiarla
// cuando quiera; la elección se guarda en este navegador (localStorage).
//
// Tipos de voz (el valor guardado):
// - 'auto': la mejor voz en español del navegador, según VOCES_PREFERIDAS.
// - 'nav:<voiceURI>': una voz concreta del navegador (Web Speech API).
// - 'piper:<id>': voz neuronal Piper que se genera en el propio navegador. El modelo se descarga una sola vez de
//   Hugging Face y queda guardado (OPFS); el texto no sale del navegador.

export const VOZ_POR_DEFECTO = 'auto'
export const CLAVE_ALMACEN = 'edutrack.edubot.voz'

// Voces del navegador: idioma, velocidad y tono (un poco más lenta y cálida que la predeterminada)
export const IDIOMA = 'es-PE'
export const VELOCIDAD = 0.95
export const TONO = 1.05

// Orden de preferencia para la voz automática: primero las neuronales en línea de Microsoft (Edge), luego Google
export const VOCES_PREFERIDAS = [
  /Microsoft .*Online \(Natural\).*Spanish/i,
  /Microsoft (Dalia|Elvira|Jorge|Alvaro|Paloma|Salome|Gonzalo)/i,
  /Google español/i,
  /(Paulina|Monica|M[oó]nica|Jorge|Diego)/i,
]

// Voces Piper disponibles (catálogo de @mintplex-labs/piper-tts-web). mb: descarga de la primera vez.
export const VOCES_PIPER = [
  { id: 'es_MX-claude-high',     nombre: 'Claude',   acento: 'México', mb: 63 },
  { id: 'es_MX-ald-medium',      nombre: 'Ald',      acento: 'México', mb: 63 },
  { id: 'es_ES-sharvard-medium', nombre: 'Sharvard', acento: 'España', mb: 77 },
  { id: 'es_ES-davefx-medium',   nombre: 'Davefx',   acento: 'España', mb: 63 },
]

export const FRASE_DE_PRUEBA = 'Hola, soy EduBot. Así sonará mi voz cuando conversemos.'
