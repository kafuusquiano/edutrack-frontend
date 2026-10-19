// Cuerpo de un aviso: respeta los saltos de línea, convierte los enlaces http(s) en enlaces y, si hay enlaces de
// YouTube, muestra su reproductor debajo del texto. Solo se enlaza http(s): nunca se interpreta HTML del autor.
import { t } from '../../../shared/i18n'
const ENLACE = /(https?:\/\/[^\s<>"']+)/g
const FINAL_SOBRANTE = /[.,;:!?)\]]+$/

/** Id de un video de YouTube (watch, youtu.be, shorts o embed), o null */
export const idYoutube = (url) => {
  try {
    const u = new URL(url)
    const host = u.hostname.replace(/^www\.|^m\./, '')
    if (host === 'youtu.be') return u.pathname.slice(1) || null
    if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      if (u.searchParams.get('v')) return u.searchParams.get('v')
      const [, tipo, id] = u.pathname.split('/')
      if (['shorts', 'embed', 'live'].includes(tipo) && id) return id
    }
  } catch { /* no es una URL válida */ }
  return null
}

const partir = (texto) => texto.split(ENLACE).map((trozo, i) => {
  if (i % 2 === 0) return { texto: trozo }
  const sobrante = trozo.match(FINAL_SOBRANTE)?.[0] || ''
  return { url: sobrante ? trozo.slice(0, -sobrante.length) : trozo, sobrante }
})

const TextoAviso = ({ texto = '' }) => {
  const trozos = partir(texto)
  const videos = [...new Set(trozos.filter(t => t.url).map(t => idYoutube(t.url)).filter(id => id && /^[\w-]{6,20}$/.test(id)))].slice(0, 3)

  return (
    <>
      <p className="avs-texto">
        {trozos.map((t, i) => (t.url
          ? <span key={i}><a href={t.url} target="_blank" rel="noopener noreferrer nofollow" className="avs-texto__enlace">{t.url}</a>{t.sobrante}</span>
          : <span key={i}>{t.texto}</span>))}
      </p>
      {videos.map(id => (
        <div key={id} className="avs-youtube">
          <iframe src={`https://www.youtube-nocookie.com/embed/${id}`} title={t('Video de YouTube del aviso')} loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin" />
        </div>
      ))}
    </>
  )
}

export default TextoAviso
