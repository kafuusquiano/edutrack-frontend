// src/features/avisos/pages/AvisosPage.jsx
// Bandeja de avisos en dos columnas: la lista a la izquierda y el aviso completo a la derecha (en el celular, el
// aviso abre en su propia vista con «Todos los avisos» para volver). El aviso elegido va en la URL (?aviso=ID),
// así las notificaciones y los correos abren el aviso correcto.
//   Estudiante: recibidos. Empresa y supervisor: recibidos y enviados. Coordinación: enviados.
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Megaphone, Plus } from 'lucide-react'
import MainLayout from '../../../shared/layout/MainLayout'
import useFetch from '../../../shared/hooks/useFetch'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { useNotification } from '../../../shared/context/NotificationContext'
import { useEventosTiempoReal, useTiempoReal } from '../../../shared/realtime/TiempoRealContext'
import { completarAviso, getAvisosEnviados, getAvisosRecibidos, leerAviso, retirarAviso } from '../api/avisosApi'
import { ROLES } from '../../../config/constants'
import { Boton, Dialogo, EncabezadoPagina, EstadoError, EstadoVacio, ModalConfirmacion, Panel, Pestanas } from '../../../shared/ui'
import ListaAvisos from '../components/ListaAvisos'
import DetalleAviso from '../components/DetalleAviso'
import RedactarAviso from '../components/RedactarAviso'
import '../components/avisos.css'

const ANCHO_DOS_COLUMNAS = '(min-width: 900px)'
const dosColumnas = () => window.matchMedia?.(ANCHO_DOS_COLUMNAS).matches ?? true

const FILTROS_RECIBIDOS = [
  { clave: 'todos',      etiqueta: 'Todos',      cumple: () => true },
  { clave: 'sin-leer',   etiqueta: 'Sin leer',   cumple: a => !a.leidoEn },
  { clave: 'pendientes', etiqueta: 'Pendientes', cumple: a => a.requiereAccion && !a.completadoEn },
]

const Cargando = () => (
  <div className="avs-bandeja" aria-busy="true">
    <div className="avs-columna"><div className="avs-cargando" role="status" aria-label="Cargando avisos" /></div>
    <div className="avs-cargando avs-cargando--detalle" />
  </div>
)

/**
 * Lista + detalle. avisos: los de la bandeja; enviados: modo de quien envió.
 * El aviso abierto sale de ?aviso=ID; en pantallas anchas, sin elección, se abre el primero.
 */
const Bandeja = ({ avisos, enviados, filtros, filtro, onFiltro, conteo, vacio, onAbrir, onCompletar, completando, onRetirar }) => {
  const [params, setParams] = useSearchParams()
  const elegido = Number(params.get('aviso')) || null
  const lista = filtros ? avisos.filter(filtros.find(f => f.clave === filtro).cumple) : avisos
  const abierto = avisos.find(a => a.id === elegido) || null

  const elegir = (id, reemplazar = false) => {
    const sig = new URLSearchParams(params)
    if (id) sig.set('aviso', String(id)); else sig.delete('aviso')
    setParams(sig, { replace: reemplazar })
  }

  // En pantallas anchas siempre hay un aviso abierto (como en una bandeja de correo)
  useEffect(() => {
    if (!abierto && lista.length && dosColumnas()) elegir(lista[0].id, true)
  }, [abierto, lista.length]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (abierto) onAbrir?.(abierto) }, [abierto?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={`avs-bandeja${abierto ? ' con-detalle' : ''}`}>
      <div className="avs-columna">
        <div className="avs-columna__cabecera">
          <h2 className="avs-columna__titulo">{enviados ? 'Mis avisos enviados' : 'Mis avisos'}</h2>
          {filtros && (
            <div className="avs-filtros" role="group" aria-label="Filtrar avisos">
              {filtros.map(f => (
                <button key={f.clave} type="button" className={`avs-filtro${filtro === f.clave ? ' es-activo' : ''}`}
                  aria-pressed={filtro === f.clave} onClick={() => onFiltro(f.clave)}>
                  {f.etiqueta}{f.clave !== 'todos' && conteo[f.clave] > 0 && <span className="avs-filtro__conteo">{conteo[f.clave]}</span>}
                </button>
              ))}
            </div>
          )}
        </div>
        {lista.length === 0
          ? <p className="avs-columna__vacio">{filtro && filtro !== 'todos' ? 'Nada por aquí con este filtro.' : vacio}</p>
          : <ListaAvisos avisos={lista} seleccionado={abierto?.id} onElegir={id => elegir(id)} enviados={enviados}
              etiqueta={enviados ? 'Avisos enviados' : 'Avisos recibidos'} />}
      </div>

      <div className="avs-lectura">
        {abierto
          ? <DetalleAviso key={abierto.id} aviso={abierto} enviado={enviados} onVolver={() => elegir(null)}
              onCompletar={hecho => onCompletar?.(abierto, hecho)} completando={completando === abierto.id}
              onRetirar={() => onRetirar?.(abierto)} />
          : <div className="avs-lectura__vacia"><Megaphone size={28} aria-hidden="true" />Elige un aviso para leerlo.</div>}
      </div>
    </div>
  )
}

/* ── Recibidos ── */
const Recibidos = () => {
  const { error } = useNotification()
  const { refrescarContadores } = useTiempoReal()
  const { data, loading, error: errorCarga, refetch } = useFetch(getAvisosRecibidos, [], { silencioso: true })
  const [avisos, setAvisos] = useState([])
  const [filtro, setFiltro] = useState('todos')
  const [completando, setCompletando] = useState(null)

  useEffect(() => { if (data) setAvisos(data) }, [data])
  useEventosTiempoReal(['AVISO'], refetch)

  const marcarLeido = async (aviso) => {
    if (aviso.leidoEn) return
    setAvisos(lista => lista.map(a => (a.id === aviso.id ? { ...a, leidoEn: new Date().toISOString() } : a)))
    try {
      await leerAviso(aviso.id)
      refrescarContadores()
    } catch { /* se reintenta al volver a abrirlo */ }
  }

  const completar = async (aviso, hecho) => {
    setCompletando(aviso.id)
    try {
      const res = await completarAviso(aviso.id, hecho)
      setAvisos(lista => lista.map(a => (a.id === aviso.id ? res.data.data : a)))
    } catch (err) {
      error(err.response?.data?.message || 'No se pudo actualizar')
    } finally {
      setCompletando(null)
    }
  }

  const conteo = useMemo(() => Object.fromEntries(FILTROS_RECIBIDOS.map(f => [f.clave, avisos.filter(f.cumple).length])), [avisos])

  if (errorCarga && !data) return <Panel><EstadoError onReintentar={refetch}>{errorCarga}</EstadoError></Panel>
  if (loading && !data) return <Cargando />
  if (!avisos.length) {
    return (
      <Panel>
        <EstadoVacio icono={Megaphone} titulo="Aún no tienes avisos">
          Los avisos que te envíen aparecerán aquí, con sus archivos y videos.
        </EstadoVacio>
      </Panel>
    )
  }
  return (
    <Bandeja avisos={avisos} filtros={FILTROS_RECIBIDOS} filtro={filtro} onFiltro={setFiltro} conteo={conteo}
      vacio="No tienes avisos." onAbrir={marcarLeido} onCompletar={completar} completando={completando} />
  )
}

/* ── Enviados ── */
const Enviados = ({ data, loading, error, refetch, onRedactar }) => {
  const { success } = useNotification()
  const [retirando, setRetirando] = useState(null)
  const avisos = data || []

  let contenido
  if (error && !data) contenido = <Panel><EstadoError onReintentar={refetch}>{error}</EstadoError></Panel>
  else if (loading && !data) contenido = <Cargando />
  else if (!avisos.length) {
    contenido = (
      <Panel>
        <EstadoVacio icono={Megaphone} titulo="Todavía no enviaste avisos"
          accion={<Boton icono={Plus} onClick={onRedactar}>Nuevo aviso</Boton>}>
          Escribe a una persona, a un grupo o a todos a la vez. Puedes adjuntar archivos y videos, y pedir una tarea con fecha límite.
        </EstadoVacio>
      </Panel>
    )
  } else contenido = <Bandeja avisos={avisos} enviados vacio="No enviaste avisos." onRetirar={setRetirando} />

  return (
    <>
      {contenido}
      <ModalConfirmacion abierto={Boolean(retirando)} onCerrar={() => setRetirando(null)} peligro
        titulo="Retirar aviso" textoConfirmar="Retirar aviso"
        mensaje="Quienes lo recibieron dejarán de verlo y se borrarán sus archivos adjuntos. No se puede deshacer."
        onConfirmar={async () => { await retirarAviso(retirando.id); success('Aviso retirado'); setRetirando(null); refetch() }} />
    </>
  )
}

const RECIBE = [ROLES.ESTUDIANTE, ROLES.EMPRESA, ROLES.SUPERVISOR_EMPRESA]
const ENVIA = [ROLES.COORDINADOR, ROLES.ADMIN_INSTITUCION, ROLES.EMPRESA, ROLES.SUPERVISOR_EMPRESA]

const AvisosPage = () => {
  const { user } = useAuthContext()
  const [params, setParams] = useSearchParams()
  const recibe = RECIBE.includes(user?.rol)
  const envia = ENVIA.includes(user?.rol)
  const [vista, setVista] = useState(recibe ? 'recibidos' : 'enviados')
  const [redactando, setRedactando] = useState(false)
  const enviadosFetch = useFetch(() => (envia ? getAvisosEnviados() : Promise.resolve({ data: { data: [] } })), [envia], { silencioso: true })

  const cambiarVista = (v) => {
    setVista(v)
    const sig = new URLSearchParams(params)
    sig.delete('aviso')
    setParams(sig, { replace: true })
  }

  return (
    <MainLayout title="Avisos">
      <div className="avs">
        <EncabezadoPagina titulo="Avisos"
          descripcion={envia ? 'Comunica fechas, entregas y novedades, con archivos y videos.' : 'Avisos de tu coordinación, empresa o supervisor.'}
          acciones={envia && <Boton icono={Plus} onClick={() => setRedactando(true)}>Nuevo aviso</Boton>} />

        {recibe && envia && (
          <Pestanas etiqueta="Bandeja" valor={vista} onCambiar={cambiarVista}
            opciones={[{ valor: 'recibidos', etiqueta: 'Recibidos' }, { valor: 'enviados', etiqueta: 'Enviados' }]} />
        )}

        {vista === 'recibidos' && recibe
          ? <Recibidos />
          : <Enviados {...enviadosFetch} onRedactar={() => setRedactando(true)} />}

        {envia && (
          <Dialogo abierto={redactando} onCerrar={() => setRedactando(false)} titulo="Nuevo aviso" tamano="lg"
            descripcion="Llega a la bandeja de cada destinatario; si es importante, también por correo.">
            {redactando && (
              <RedactarAviso onCancelar={() => setRedactando(false)}
                onEnviado={() => { setRedactando(false); enviadosFetch.refetch(); if (vista !== 'enviados') cambiarVista('enviados') }} />
            )}
          </Dialogo>
        )}
      </div>
    </MainLayout>
  )
}

export default AvisosPage
