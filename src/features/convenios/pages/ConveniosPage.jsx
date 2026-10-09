import { useState, useEffect } from 'react'
import MainLayout from '../../../shared/layout/MainLayout'
import Table from '../../../shared/components/Table/Table'
import Modal from '../../../shared/components/Modal/Modal'
import { getConvenios, createConvenio, deleteConvenio, toggleConvenio } from '../api/convenioApi'
import useFetch from '../../../shared/hooks/useFetch'
import { useNotification } from '../../../shared/context/NotificationContext'
import { formatDate, diasRestantes } from '../../../shared/utils/formatDate'
import axiosInstance from '../../../shared/api/axiosInstance'
import '../../../shared/styles/dashboard.css'
import './ConveniosPage.css'

/* ══════════════════════════════════════════════
   Íconos SVG inline
   ══════════════════════════════════════════════ */
const IconNuevo      = () => (<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>)
const IconDoc        = () => (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="13" y2="17"/></svg>)
const IconActivos    = () => (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>)
const IconInactivos  = () => (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>)
const IconToggleOn   = () => (<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="5" width="22" height="14" rx="7"/><circle cx="16" cy="12" r="3" fill="currentColor" stroke="none"/></svg>)
const IconToggleOff  = () => (<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="5" width="22" height="14" rx="7"/><circle cx="8" cy="12" r="3" fill="currentColor" stroke="none"/></svg>)
const IconEliminar   = () => (<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>)
const IconEmpresa    = () => (<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>)
const IconCalendario = () => (<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>)
const IconTexto      = () => (<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>)
const IconGuardar    = () => (<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>)
const IconAlerta     = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>)
const IconEmpty      = () => (<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="13" y2="17"/></svg>)
const IconWarning    = () => (<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>)

/* ── Helper estado ── */
const estadoConvenio = (fechaFin) => {
  const dias = diasRestantes(fechaFin)
  if (dias <= 0)  return { badge: 'badge--red',    label: 'Vencido', cls: 'cp-estado--vencido' }
  if (dias <= 30) return { badge: 'badge--yellow', label: `${dias}d`, cls: 'cp-estado--proximo' }
  return              { badge: 'badge--green',   label: 'Vigente', cls: '' }
}

/* ══════════════════════════════════════════════
   Modal de confirmación inline (reemplaza window.confirm)
   ══════════════════════════════════════════════ */
const ConfirmModal = ({ isOpen, onClose, onConfirm, title, message, confirmLabel = 'Confirmar', variant = 'danger' }) => {
  if (!isOpen) return null
  return (
    <div className="cp-confirm-overlay" onClick={onClose}>
      <div className="cp-confirm-box" onClick={e => e.stopPropagation()}>
        <div className={`cp-confirm-icon cp-confirm-icon--${variant}`}>
          <IconWarning />
        </div>
        <h3 className="cp-confirm-title">{title}</h3>
        <p className="cp-confirm-msg">{message}</p>
        <div className="cp-confirm-actions">
          <button className="cp-confirm-btn cp-confirm-btn--cancel" onClick={onClose}>
            Cancelar
          </button>
          <button className={`cp-confirm-btn cp-confirm-btn--${variant}`} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════
   Componente principal
   ══════════════════════════════════════════════ */
const ConveniosPage = () => {
  const { success, error } = useNotification()
  const [modalOpen,   setModalOpen]   = useState(false)
  const [loading,     setLoading]     = useState(false)
  const [empresas,    setEmpresas]    = useState([])
  const [confirm,     setConfirm]     = useState(null)   // { type, id, activo }
  const [form, setForm] = useState({ empresaId: '', descripcion: '', fechaInicio: '', fechaFin: '' })

  const { data: convenios, loading: loadC, refetch } = useFetch(getConvenios)

  useEffect(() => {
    axiosInstance.get('/empresas')
      .then(res => {
        const payload = res.data?.data ?? res.data ?? res
        setEmpresas(Array.isArray(payload) ? payload : [])
      })
      .catch(() => {})
  }, [])

  const onChange  = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  const resetForm = () => setForm({ empresaId: '', descripcion: '', fechaInicio: '', fechaFin: '' })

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
      setModalOpen(false); resetForm(); refetch()
    } catch { error('Error al crear el convenio') }
    finally  { setLoading(false) }
  }

  /* ── Toggle ── */
  const confirmarToggle = (id, activo) => setConfirm({ type: 'toggle', id, activo })
  const ejecutarToggle  = async () => {
    const { id, activo } = confirm
    setConfirm(null)
    try {
      await toggleConvenio(id)
      success(`Convenio ${activo ? 'desactivado' : 'activado'} correctamente`)
      refetch()
    } catch { error('Error al cambiar estado del convenio') }
  }

  /* ── Eliminar ── */
  const confirmarEliminar = (id) => setConfirm({ type: 'delete', id })
  const ejecutarEliminar  = async () => {
    const { id } = confirm
    setConfirm(null)
    try {
      await deleteConvenio(id)
      success('Convenio eliminado')
      refetch()
    } catch { error('No se puede eliminar: tiene solicitudes asociadas') }
  }

  /* ── Columnas ── */
  const columnas = [
    {
      key: 'empresa',
      label: 'Empresa',
      render: r => (
        <div className="cp-cell-empresa">
          <span className="cp-empresa-icon"><IconEmpresa /></span>
          <span className="cp-empresa-name">{r.empresa?.nombre || '—'}</span>
        </div>
      ),
    },
    {
      key: 'descripcion',
      label: 'Descripción',
      render: r => <span className="cp-cell-desc">{r.descripcion || '—'}</span>,
    },
    {
      key: 'fechaInicio',
      label: 'Inicio',
      render: r => (
        <span className="cp-cell-date"><IconCalendario />{formatDate(r.fechaInicio)}</span>
      ),
    },
    {
      key: 'fechaFin',
      label: 'Vencimiento',
      render: r => {
        const { cls } = estadoConvenio(r.fechaFin)
        return <span className={`cp-cell-date ${cls}`}><IconCalendario />{formatDate(r.fechaFin)}</span>
      },
    },
    {
      key: 'estado',
      label: 'Estado',
      render: r => {
        const { badge, label } = estadoConvenio(r.fechaFin)
        return <span className={`badge ${badge}`}>{label}</span>
      },
    },
    {
      key: 'activo',
      label: 'Activo',
      render: r => (
        <span className={`badge ${r.activo ? 'badge--green' : 'badge--red'}`}>
          {r.activo ? 'Activo' : 'Inactivo'}
        </span>
      ),
    },
    {
      key: 'acciones',
      label: 'Acciones',
      render: r => (
        <div className="cp-actions">
          <button
            className={`cp-btn ${r.activo ? 'cp-btn--deactivate' : 'cp-btn--activate'}`}
            onClick={() => confirmarToggle(r.id, r.activo)}
            title={r.activo ? 'Desactivar convenio' : 'Activar convenio'}
          >
            {r.activo ? <><IconToggleOn /> Desactivar</> : <><IconToggleOff /> Activar</>}
          </button>
          <button
            className="cp-btn cp-btn--delete"
            onClick={() => confirmarEliminar(r.id)}
            title="Eliminar convenio"
          >
            <IconEliminar /> Eliminar
          </button>
        </div>
      ),
    },
  ]

  /* ── KPIs ── */
  const activos   = convenios?.filter(c =>  c.activo) ?? []
  const inactivos = convenios?.filter(c => !c.activo) ?? []
  const kpis = [
    { label: 'Total convenios', value: convenios?.length ?? 0, mod: 'blue',  Icon: IconDoc      },
    { label: 'Activos',         value: activos.length,          mod: 'green', Icon: IconActivos  },
    { label: 'Inactivos',       value: inactivos.length,        mod: 'red',   Icon: IconInactivos},
  ]

  return (
    <MainLayout title="Gestión de Convenios">
      <div className="page">

        {/* ── Encabezado ── */}
        <div className="page-header">
          <div>
            <h2 className="page-header__title">Convenios</h2>
            <p className="page-header__sub">Administra los convenios con empresas</p>
          </div>
          <button className="cp-btn-nuevo" onClick={() => setModalOpen(true)}>
            <IconNuevo /> Nuevo convenio
          </button>
        </div>

        {/* ── KPIs ── */}
        <div className="kpi-grid kpi-grid--3">
          {kpis.map(({ label, value, mod, Icon }) => (
            <div key={label} className={`kpi-card kpi-card--${mod}`}>
              <div className="kpi-card__icon"><Icon /></div>
              <p className="kpi-card__value">{value}</p>
              <p className="kpi-card__label">{label}</p>
            </div>
          ))}
        </div>

        {/* ── Tabla ── */}
        {!loadC && !convenios?.length ? (
          <div className="cp-empty">
            <span className="cp-empty__icon"><IconEmpty /></span>
            <p className="cp-empty__title">Sin convenios registrados</p>
            <p className="cp-empty__hint">Crea el primer convenio con el botón de arriba.</p>
          </div>
        ) : (
          <div className="panel cp-table-panel">
            <Table
              columns={columnas}
              data={convenios ?? []}
              loading={loadC}
              emptyMessage="No hay convenios registrados"
            />
          </div>
        )}

        {/* ── Modal: nuevo convenio ── */}
        <Modal
          isOpen={modalOpen}
          onClose={() => { setModalOpen(false); resetForm() }}
          title="Nuevo convenio"
        >
          <form onSubmit={onSubmit} className="cp-form">

            <div className="cp-field">
              <label className="cp-label">
                <span className="cp-label__icon"><IconEmpresa /></span>
                Empresa <span className="cp-label__req">*</span>
              </label>
              <select name="empresaId" value={form.empresaId} onChange={onChange} className="cp-select" required>
                <option value="">Selecciona una empresa</option>
                {empresas.map(e => <option key={e.id} value={e.id}>{e.nombre}</option>)}
              </select>
              {empresas.length === 0 && <p className="cp-hint">No hay empresas disponibles.</p>}
            </div>

            <div className="cp-field">
              <label className="cp-label">
                <span className="cp-label__icon"><IconTexto /></span>
                Descripción del convenio <span className="cp-label__req">*</span>
              </label>
              <input name="descripcion" value={form.descripcion} onChange={onChange}
                className="cp-input" placeholder="Ej: Convenio marco de prácticas preprofesionales 2026" required />
            </div>

            <div className="cp-field">
              <label className="cp-label">
                <span className="cp-label__icon"><IconCalendario /></span>
                Período de vigencia <span className="cp-label__req">*</span>
              </label>
              <div className="cp-fechas">
                <div className="cp-subfield">
                  <label className="cp-sublabel">Inicio</label>
                  <input type="date" name="fechaInicio" value={form.fechaInicio}
                    onChange={onChange} className="cp-input" required />
                </div>
                <div className="cp-subfield">
                  <label className="cp-sublabel">Fin</label>
                  <input type="date" name="fechaFin" value={form.fechaFin}
                    min={form.fechaInicio || undefined} onChange={onChange} className="cp-input" required />
                </div>
              </div>
            </div>

            <div className="cp-aviso">
              <span className="cp-aviso__icon"><IconAlerta /></span>
              <p className="cp-aviso__text">
                El convenio quedará activo desde la fecha de inicio hasta la fecha de fin indicadas.
              </p>
            </div>

            <button type="submit" className="cp-submit" disabled={loading}>
              {loading
                ? <><span className="cp-spinner" /> Guardando...</>
                : <><IconGuardar /> Crear convenio</>
              }
            </button>

          </form>
        </Modal>

        {/* ── Modal de confirmación: toggle ── */}
        <ConfirmModal
          isOpen={confirm?.type === 'toggle'}
          onClose={() => setConfirm(null)}
          onConfirm={ejecutarToggle}
          title={confirm?.activo ? 'Desactivar convenio' : 'Activar convenio'}
          message={
            confirm?.activo
              ? 'El convenio quedará inactivo y no podrá usarse para nuevas solicitudes.'
              : 'El convenio volverá a estar disponible para nuevas solicitudes de práctica.'
          }
          confirmLabel={confirm?.activo ? 'Desactivar' : 'Activar'}
          variant={confirm?.activo ? 'warning' : 'success'}
        />

        {/* ── Modal de confirmación: eliminar ── */}
        <ConfirmModal
          isOpen={confirm?.type === 'delete'}
          onClose={() => setConfirm(null)}
          onConfirm={ejecutarEliminar}
          title="Eliminar convenio"
          message="Esta acción es permanente y no se puede deshacer. El convenio y sus datos asociados serán eliminados."
          confirmLabel="Eliminar definitivamente"
          variant="danger"
        />

      </div>
    </MainLayout>
  )
}

export default ConveniosPage