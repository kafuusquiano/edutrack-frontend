import { useState } from 'react'
import MainLayout from '../../../components/layout/MainLayout'
import Modal from '../../../components/common/Modal/Modal'
import Button from '../../../components/common/Button/Button'
import SubidaDocumentos from '../../solicitudes/components/SubidaDocumentos'
import { getDocumentosBySolicitud, deleteDocumento, getArchivoDocumento } from '../../../api/documentoApi'
import { abrirArchivo } from '../../../utils/abrirArchivo'
import { getMisSolicitudes } from '../../../api/solicitudApi'
import useFetch from '../../../hooks/useFetch'
import { useNotification } from '../../../context/NotificationContext'
import { formatDate } from '../../../utils/formatDate'
import './DocumentosPage.css'

/* ── Íconos SVG inline ── */
const IconPlus = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19"/>
    <line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
)

const IconFile = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
    <polyline points="14 2 14 8 20 8"/>
    <line x1="16" y1="13" x2="8" y2="13"/>
    <line x1="16" y1="17" x2="8" y2="17"/>
  </svg>
)

const IconTrash = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/>
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
    <path d="M10 11v6"/><path d="M14 11v6"/>
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
  </svg>
)

const IconView = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>
)

const IconWarning = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
    <line x1="12" y1="9" x2="12" y2="13"/>
    <line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
)

const IconFolderEmpty = () => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
    <line x1="12" y1="11" x2="12" y2="17"/>
    <line x1="9" y1="14" x2="15" y2="14"/>
  </svg>
)

/* ── Config por tipo ── */
const TIPO_CFG = {
  CARTA_PRESENTACION: { label: 'Carta de presentación', mod: 'blue'   },
  CONVENIO:           { label: 'Convenio',               mod: 'green'  },
  INFORME_FINAL:      { label: 'Informe final',          mod: 'purple' },
  OTRO:               { label: 'Otro',                   mod: 'gray'   },
}

const DocumentosPage = () => {
  const { success, error } = useNotification()
  const [modalOpen, setModalOpen] = useState(false)

  const { data: solicitudes } = useFetch(getMisSolicitudes)
  const activa = solicitudes?.find(s => s.estado === 'EN_CURSO' || s.estado === 'APROBADA')

  const { data: documentos, loading, refetch } = useFetch(
    () => activa ? getDocumentosBySolicitud(activa.id) : Promise.resolve({ data: [] }),
    [activa?.id]
  )

  // Los documentos son privados: se piden al backend con la sesión en lugar de abrir una URL pública
  const handleVer = async (doc) => {
    try {
      await abrirArchivo(() => getArchivoDocumento(doc.id))
    } catch (err) {
      error(err.response?.data?.message || 'No se pudo abrir el documento')
    }
  }

  const handleEliminar = async (id) => {
    if (!window.confirm('¿Eliminar este documento?')) return
    try {
      await deleteDocumento(id)
      success('Documento eliminado')
      refetch()
    } catch {
      error('Error al eliminar el documento')
    }
  }

  return (
    <MainLayout title="Mis Documentos">
      <div className="doc-page">

        {/* ── Encabezado ── */}
        <div className="doc-page__header">
          <div className="doc-page__header-text">
            <h2 className="doc-page__title">Documentos</h2>
            <p className="doc-page__subtitle">Gestiona los documentos de tu práctica</p>
          </div>
          {activa && (
            <button className="doc-btn-upload" onClick={() => setModalOpen(true)}>
              <IconPlus />
              Subir documento
            </button>
          )}
        </div>

        {/* ── Alerta sin práctica activa ── */}
        {!activa && (
          <div className="doc-alert doc-alert--warning">
            <span className="doc-alert__icon"><IconWarning /></span>
            <p className="doc-alert__text">
              No tienes una práctica activa. Los documentos se asocian a una práctica en curso.
            </p>
          </div>
        )}

        {/* ── Estado cargando ── */}
        {loading && (
          <div className="doc-loading">
            <span className="doc-loading__spinner" />
            <span className="doc-loading__text">Cargando documentos...</span>
          </div>
        )}

        {/* ── Estado vacío ── */}
        {!loading && !documentos?.length && (
          <div className="doc-empty">
            <span className="doc-empty__icon"><IconFolderEmpty /></span>
            <p className="doc-empty__title">Sin documentos aún</p>
            <p className="doc-empty__hint">
              {activa
                ? 'Sube tu primer documento con el botón de arriba.'
                : 'Aquí aparecerán los documentos cuando tengas una práctica activa.'}
            </p>
          </div>
        )}

        {/* ── Lista de documentos ── */}
        {!loading && !!documentos?.length && (
          <div className="doc-list">
            {documentos.map(doc => {
              const cfg = TIPO_CFG[doc.tipo] || { label: doc.tipo, mod: 'gray' }
              return (
                <div key={doc.id} className={`doc-card doc-card--${cfg.mod}`}>
                  <div className="doc-card__icon-wrap">
                    <IconFile size={22} />
                  </div>
                  <div className="doc-card__info">
                    <p className="doc-card__name">{doc.nombre || 'Documento'}</p>
                    <div className="doc-card__meta">
                      <span className={`doc-badge doc-badge--${cfg.mod}`}>{cfg.label}</span>
                      <span className="doc-card__date">{formatDate(doc.fechaSubida)}</span>
                    </div>
                  </div>
                  <div className="doc-card__actions">
                    <button
                      type="button"
                      className="doc-btn-ver"
                      onClick={() => handleVer(doc)}
                    >
                      <IconView />
                      Ver
                    </button>
                    <button
                      className="doc-btn-delete"
                      onClick={() => handleEliminar(doc.id)}
                      title="Eliminar documento"
                    >
                      <IconTrash />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* ── Modal subida ── */}
        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title="Subir documento"
        >
          {activa && (
            <SubidaDocumentos
              solicitudId={activa.id}
              onSuccess={() => { setModalOpen(false); refetch() }}
            />
          )}
        </Modal>

      </div>
    </MainLayout>
  )
}

export default DocumentosPage