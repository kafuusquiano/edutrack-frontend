// Convenios de la institución con las empresas: crear, renovar (alargar la fecha de fin), activar o desactivar y eliminar.
import { useState, useEffect, useId } from 'react'
import { Plus, Power, RefreshCw, Trash2 } from 'lucide-react'
import MainLayout from '../../../shared/layout/MainLayout'
import { getConvenios, createConvenio, deleteConvenio, renovarConvenio, toggleConvenio } from '../api/convenioApi'
import useFetch from '../../../shared/hooks/useFetch'
import { useNotification } from '../../../shared/context/NotificationContext'
import { formatDate, diasRestantes } from '../../../shared/utils/formatDate'
// Directo y no por la feature empresa: empresa → solicitudes → convenios cerraría un ciclo
import axiosInstance from '../../../shared/api/axiosInstance'
import { Aviso, Avatar, Boton, Campo, Dialogo, EncabezadoPagina, Estado, Filtros, ModalConfirmacion, Panel, Tabla } from '../../../shared/ui'
import './ConveniosPage.css'
import { t } from '../../../shared/i18n'

/* ── Vigencia por fecha de fin ── */
const vigencia = (fechaFin) => {
  const dias = diasRestantes(fechaFin)
  if (dias <= 0)  return { tono: 'peligro',   texto: 'Vencido' }
  if (dias <= 30) return { tono: 'pendiente', texto: t('Vence en {{count}} días', { count: dias }) }
  return              { tono: 'ok',        texto: 'Vigente' }
}

const VACIO = { empresaId: '', descripcion: '', fechaInicio: '', fechaFin: '' }

/* ── Fechas locales en formato YYYY-MM-DD (sin pasar por UTC: no se corre un día) ── */
const aISO = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const deISO = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }
const hoyISO = () => aISO(new Date())
const sumarDias = (s, n) => { const d = deISO(s); d.setDate(d.getDate() + n); return aISO(d) }
const sumarMeses = (s, n) => { const d = deISO(s); d.setMonth(d.getMonth() + n); return aISO(d) }
// La renovación cuenta desde la fecha de fin actual o desde hoy si ya venció
const baseRenovacion = (c) => (c.fechaFin > hoyISO() ? c.fechaFin : hoyISO())
const PLAZOS = [{ meses: 6, texto: '6 meses' }, { meses: 12, texto: '1 año' }, { meses: 24, texto: '2 años' }]

const ConveniosPage = () => {
  const { success, error } = useNotification()
  const [modalOpen, setModalOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [empresas, setEmpresas] = useState([])
  const [confirm, setConfirm] = useState(null)   // { type: 'toggle' | 'delete', convenio }
  const [form, setForm] = useState(VACIO)
  const [filtro, setFiltro] = useState('todos')
  const [busqueda, setBusqueda] = useState('')
  const idForm = useId()
  const idRenovar = useId()
  const [renovando, setRenovando] = useState(null)   // convenio que se renueva
  const [nuevaFin, setNuevaFin] = useState('')
  const [guardandoRenovacion, setGuardandoRenovacion] = useState(false)

  const { data: convenios, loading: loadC, error: errorC, refetch } = useFetch(getConvenios, [], { silencioso: true })

  useEffect(() => {
    axiosInstance.get('/empresas')
      .then(res => {
        const payload = res.data?.data ?? res.data ?? res
        setEmpresas(Array.isArray(payload) ? payload : [])
      })
      .catch(() => {})
  }, [])

  const onChange  = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  const cerrarFormulario = () => { setModalOpen(false); setForm(VACIO) }

  /* ── Crear ── */
  const onSubmit = async (e) => {
    e.preventDefault()
    if (!form.empresaId || !form.descripcion || !form.fechaInicio || !form.fechaFin) {
      error('Completa todos los campos obligatorios'); return
    }
    setLoading(true)
    try {
      await createConvenio({
        empresaId:   Number(form.empresaId),
        descripcion: form.descripcion,
        fechaInicio: form.fechaInicio,
        fechaFin:    form.fechaFin,
      })
      success('Convenio creado correctamente')
      cerrarFormulario(); refetch()
    } catch { error('Error al crear el convenio') }
    finally  { setLoading(false) }
  }

  /* ── Renovar: nueva fecha de fin (por defecto, un año más) ── */
  const abrirRenovar = (c) => { setRenovando(c); setNuevaFin(sumarMeses(baseRenovacion(c), 12)) }
  const cerrarRenovar = () => { if (!guardandoRenovacion) { setRenovando(null); setNuevaFin('') } }
  const onRenovar = async (e) => {
    e.preventDefault()
    if (!nuevaFin) return
    setGuardandoRenovacion(true)
    try {
      await renovarConvenio(renovando.id, nuevaFin)
      success(t('Convenio con {{empresa}} renovado hasta el {{fecha}}', { empresa: renovando.empresa?.nombre || t('la empresa'), fecha: formatDate(nuevaFin) }))
      setRenovando(null); setNuevaFin(''); refetch()
    } catch (err) {
      error(err.response?.data?.message || 'No se pudo renovar el convenio')
    } finally {
      setGuardandoRenovacion(false)
    }
  }

  /* ── Activar / desactivar y eliminar (el diálogo muestra el error si falla) ── */
  const ejecutarToggle = async () => {
    const { id, activo } = confirm.convenio
    try { await toggleConvenio(id) } catch { throw new Error('Error al cambiar estado del convenio') }
    success(activo ? 'Convenio desactivado correctamente' : 'Convenio activado correctamente')
    setConfirm(null)
    refetch()
  }
  const ejecutarEliminar = async () => {
    try { await deleteConvenio(confirm.convenio.id) } catch { throw new Error('No se puede eliminar: tiene solicitudes asociadas') }
    success('Convenio eliminado')
    setConfirm(null)
    refetch()
  }

  const lista = convenios || []
  const activos = lista.filter(c => c.activo).length
  const porVencer = lista.filter(c => { const d = diasRestantes(c.fechaFin); return c.activo && d > 0 && d <= 30 }).length
  const q = busqueda.trim().toLowerCase()
  const filas = lista.filter(c => (filtro === 'todos' || (filtro === 'activos' ? c.activo : !c.activo))
    && (!q || `${c.empresa?.nombre || ''} ${c.descripcion || ''}`.toLowerCase().includes(q)))
  const cargando = loadC && !convenios

  const columnas = [
    {
      clave: 'empresa', etiqueta: 'Empresa', principal: true,
      render: r => <span className="cnv-empresa"><Avatar nombre={r.empresa?.nombre} tamano="sm" className="cnv-avatar" decorativo />{r.empresa?.nombre || '—'}</span>,
    },
    { clave: 'descripcion', etiqueta: 'Descripción', render: r => <span className="cnv-desc">{r.descripcion || '—'}</span> },
    { clave: 'periodo', etiqueta: 'Periodo', render: r => <span className="cnv-tabular">{formatDate(r.fechaInicio)} — {formatDate(r.fechaFin)}</span> },
    { clave: 'vigencia', etiqueta: 'Vigencia', render: r => { const v = vigencia(r.fechaFin); return <Estado tono={v.tono}>{v.texto}</Estado> } },
    { clave: 'activo', etiqueta: 'Uso', render: r => <Estado tono={r.activo ? 'info' : 'neutro'}>{r.activo ? 'Activo' : 'Inactivo'}</Estado> },
    {
      clave: 'acciones', etiqueta: 'Acciones', alinear: 'fin',
      render: r => (
        <span className="cnv-acciones">
          <Boton tamano="sm" variante={diasRestantes(r.fechaFin) <= 30 ? 'primario' : 'secundario'} icono={RefreshCw} onClick={() => abrirRenovar(r)}
            aria-label={t('Renovar convenio con {{empresa}}', { empresa: r.empresa?.nombre || t('la empresa') })}>
            Renovar
          </Boton>
          <Boton tamano="sm" variante="secundario" icono={Power} onClick={() => setConfirm({ type: 'toggle', convenio: r })}>
            {r.activo ? 'Desactivar' : 'Activar'}
          </Boton>
          <Boton tamano="sm" variante="fantasma" icono={Trash2} className="cnv-eliminar"
            aria-label={t('Eliminar convenio con {{empresa}}', { empresa: r.empresa?.nombre || t('la empresa') })} onClick={() => setConfirm({ type: 'delete', convenio: r })} />
        </span>
      ),
    },
  ]

  return (
    <MainLayout title="Gestión de Convenios">
      <div className="cnv">
        <EncabezadoPagina titulo="Convenios" descripcion="Acuerdos de la institución con las empresas. Sin convenio vigente no hay solicitudes ni ofertas."
          acciones={<Boton icono={Plus} onClick={() => setModalOpen(true)}>Nuevo convenio</Boton>} />

        <dl className="cnv-cifras" aria-label={t('Resumen de convenios')}>
          <div><dt>{t('Total')}</dt><dd>{cargando ? '—' : lista.length}</dd></div>
          <div><dt>{t('Activos')}</dt><dd>{cargando ? '—' : activos}</dd></div>
          <div className={porVencer ? 'es-pendiente' : undefined}><dt>{t('Vencen en 30 días')}</dt><dd>{cargando ? '—' : porVencer}</dd></div>
        </dl>

        <Panel relleno={false}>
          {lista.length > 0 && (
            <div className="cnv-filtros">
              <Filtros etiqueta="Filtrar convenios" valor={filtro} onCambiar={setFiltro}
                opciones={[
                  { valor: 'todos', etiqueta: 'Todos', conteo: lista.length },
                  { valor: 'activos', etiqueta: 'Activos', conteo: activos },
                  { valor: 'inactivos', etiqueta: 'Inactivos', conteo: lista.length - activos },
                ]}
                busqueda={busqueda} onBuscar={setBusqueda} placeholderBusqueda="Buscar empresa o descripción" />
            </div>
          )}
          <Tabla etiqueta="Convenios" columnas={columnas} filas={filas} cargando={cargando}
            error={convenios ? null : errorC} onReintentar={refetch}
            vacio={lista.length
              ? { titulo: 'Ningún convenio coincide', texto: 'Prueba con otro filtro o borra la búsqueda.' }
              : { titulo: 'Sin convenios registrados', texto: 'Crea el primero con «Nuevo convenio».' }} />
        </Panel>
      </div>

      <Dialogo abierto={modalOpen} onCerrar={cerrarFormulario} cerrable={!loading} titulo="Nuevo convenio"
        descripcion="Quedará activo desde la fecha de inicio hasta la fecha de fin."
        pie={<>
          <Boton variante="secundario" onClick={cerrarFormulario} disabled={loading}>Cancelar</Boton>
          <Boton type="submit" form={idForm} cargando={loading}>Crear convenio</Boton>
        </>}>
        <form id={idForm} onSubmit={onSubmit} className="cnv-form">
          <Campo como="select" etiqueta="Empresa" name="empresaId" value={form.empresaId} onChange={onChange} requerido>
            <option value="">{t('Selecciona una empresa')}</option>
            {empresas.map(e => <option key={e.id} value={e.id}>{e.nombre}</option>)}
          </Campo>
          {empresas.length === 0 && <Aviso tono="info">No hay empresas disponibles. Aparecen cuando una empresa se registra con el código de tu institución.</Aviso>}
          <Campo etiqueta="Descripción del convenio" name="descripcion" value={form.descripcion} onChange={onChange} requerido
            placeholder="Ej.: Convenio marco de prácticas preprofesionales 2026" />
          <div className="cnv-fechas">
            <Campo etiqueta="Inicio" type="date" name="fechaInicio" value={form.fechaInicio} onChange={onChange} requerido />
            <Campo etiqueta="Fin" type="date" name="fechaFin" value={form.fechaFin} min={form.fechaInicio || undefined} onChange={onChange} requerido />
          </div>
        </form>
      </Dialogo>

      <Dialogo abierto={Boolean(renovando)} onCerrar={cerrarRenovar} cerrable={!guardandoRenovacion}
        titulo={renovando?.empresa?.nombre ? t('Renovar convenio con {{empresa}}', { empresa: renovando.empresa.nombre }) : 'Renovar convenio'}
        descripcion={renovando ? t(diasRestantes(renovando.fechaFin) <= 0 ? 'Venció el {{fecha}}. Elige hasta cuándo se amplía; vuelve a quedar vigente y activo.' : 'Vence el {{fecha}}. Elige hasta cuándo se amplía; vuelve a quedar vigente y activo.', { fecha: formatDate(renovando.fechaFin) }) : undefined}
        pie={<>
          <Boton variante="secundario" onClick={cerrarRenovar} disabled={guardandoRenovacion}>Cancelar</Boton>
          <Boton type="submit" form={idRenovar} icono={RefreshCw} cargando={guardandoRenovacion} disabled={!nuevaFin}>Renovar convenio</Boton>
        </>}>
        {renovando && (
          <form id={idRenovar} onSubmit={onRenovar} className="cnv-form">
            <div className="cnv-plazos" role="group" aria-label={t('Ampliar por')}>
              {PLAZOS.map(p => {
                const fecha = sumarMeses(baseRenovacion(renovando), p.meses)
                return (
                  <button key={p.meses} type="button" className={`cnv-plazo${nuevaFin === fecha ? ' es-activo' : ''}`}
                    aria-pressed={nuevaFin === fecha} onClick={() => setNuevaFin(fecha)}>
                    <strong>+ {t(p.texto)}</strong><span>{t('hasta el {{fecha}}', { fecha: formatDate(fecha) })}</span>
                  </button>
                )
              })}
            </div>
            <Campo etiqueta="Nueva fecha de fin" type="date" value={nuevaFin} requerido
              min={sumarDias(baseRenovacion(renovando), 1)} onChange={e => setNuevaFin(e.target.value)} />
          </form>
        )}
      </Dialogo>

      <ModalConfirmacion abierto={confirm?.type === 'toggle'} onCerrar={() => setConfirm(null)}
        titulo={confirm?.convenio.activo ? 'Desactivar convenio' : 'Activar convenio'}
        textoConfirmar={confirm?.convenio.activo ? 'Desactivar' : 'Activar'}
        mensaje={confirm?.convenio.activo
          ? 'El convenio quedará inactivo y no podrá usarse para nuevas solicitudes.'
          : 'El convenio volverá a estar disponible para nuevas solicitudes de práctica.'}
        onConfirmar={ejecutarToggle} />

      <ModalConfirmacion abierto={confirm?.type === 'delete'} onCerrar={() => setConfirm(null)} peligro
        titulo="Eliminar convenio" textoConfirmar="Eliminar definitivamente"
        mensaje="Esta acción es permanente y no se puede deshacer. El convenio y sus datos asociados serán eliminados."
        onConfirmar={ejecutarEliminar} />
    </MainLayout>
  )
}

export default ConveniosPage
