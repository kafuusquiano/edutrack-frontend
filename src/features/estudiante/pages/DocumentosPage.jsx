  import { useState } from 'react'
  import { PlusCircle, FileText, Trash2 } from 'lucide-react'
  import MainLayout from '../../../components/layout/MainLayout'
  import Modal from '../../../components/common/Modal/Modal'
  import Button from '../../../components/common/Button/Button'
  import SubidaDocumentos from '../../solicitudes/components/SubidaDocumentos'
  import { getDocumentosBySolicitud, deleteDocumento } from '../../../api/documentoApi'
  import { getMisSolicitudes } from '../../../api/solicitudApi'
  import useFetch from '../../../hooks/useFetch'
  import { useNotification } from '../../../context/NotificationContext'
  import { formatDate } from '../../../utils/formatDate'
  import '../../../assets/styles/dashboard.css'

  const TIPO_LABEL = {
    CARTA_PRESENTACION: 'Carta de Presentación',
    CONVENIO:           'Convenio',
    INFORME_FINAL:      'Informe Final',
    OTRO:               'Otro',
  }
  const TIPO_MOD = {
    CARTA_PRESENTACION: 'blue',
    CONVENIO:           'green',
    INFORME_FINAL:      'purple',
    OTRO:               'gray',
  }

  const DocumentosPage = () => {
    const { success, error } = useNotification()
    const [modalOpen, setModalOpen] = useState(false)

    const { data: solicitudes } = useFetch(getMisSolicitudes)
    const activa = solicitudes?.find(s => s.estado === 'EN_CURSO' || s.estado === 'APROBADA')

    const { data: documentos, loading, refetch } = useFetch(
      () => activa ? getDocumentosBySolicitud(activa.id) : Promise.resolve({ data:[] }),
      [activa?.id]
    )

    const handleEliminar = async (id) => {
      if (!window.confirm('¿Eliminar este documento?')) return
      try { await deleteDocumento(id); success('Documento eliminado'); refetch() }
      catch { error('Error al eliminar') }
    }

    return (
      <MainLayout title="Mis Documentos">
        <div className="page">

          <div className="page-header">
            <div className="page-header__info">
              <h2 className="page-header__title">Documentos</h2>
              <p className="page-header__sub">Gestiona los documentos de tu práctica</p>
            </div>
            {activa && (
              <Button onClick={() => setModalOpen(true)}>
                <PlusCircle size={15} style={{ marginRight:'.4rem' }} /> Subir documento
              </Button>
            )}
          </div>

          {!activa && (
            <div className="alert-banner alert-banner--yellow">
              ⚠️ No tienes una práctica activa. Los documentos se asocian a una práctica en curso.
            </div>
          )}

          {loading ? (
            <p className="loading-text">Cargando documentos...</p>
          ) : !documentos?.length ? (
            <div className="panel">
              <div className="empty-state">
                <p className="empty-state__icon">📁</p>
                <p className="empty-state__text">No hay documentos subidos aún.</p>
              </div>
            </div>
          ) : (
            <div className="doc-list">
              {documentos.map(doc => (
                <div key={doc.id} className="doc-item">
                  <div className="doc-item__left">
                    <FileText size={28} style={{ color:'var(--color-text-soft)' }} />
                    <div>
                      <p className="doc-item__name">{doc.nombre || 'Documento'}</p>
                      <div className="doc-item__meta">
                        <span className={`badge badge--${TIPO_MOD[doc.tipo] || 'gray'}`}>
                          {TIPO_LABEL[doc.tipo] || doc.tipo}
                        </span>
                        <span className="doc-item__date">{formatDate(doc.fechaSubida)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="doc-item__actions">
                    <a href={doc.url} target="_blank" rel="noreferrer" className="doc-item__ver">
                      Ver
                    </a>
                    <Button size="sm" variant="danger" onClick={() => handleEliminar(doc.id)}>
                      <Trash2 size={13} />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Subir documento">
            {activa && (
              <SubidaDocumentos solicitudId={activa.id} onSuccess={() => { setModalOpen(false); refetch() }} />
            )}
          </Modal>

        </div>
      </MainLayout>
    )
  }

  export default DocumentosPage