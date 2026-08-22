import { useState } from 'react'

import MainLayout from '../../../components/layout/MainLayout'
import Modal from '../../../components/common/Modal/Modal'
import Button from '../../../components/common/Button/Button'
import SubidaDocumentos from '../../solicitudes/components/SubidaDocumentos'

import {
  getDocumentosBySolicitud,
  deleteDocumento,
} from '../../../api/documentoApi'

import { getMisSolicitudes } from '../../../api/solicitudApi'
import useFetch from '../../../hooks/useFetch'
import { useNotification } from '../../../context/NotificationContext'
import { formatDate } from '../../../utils/formatDate'

const TIPO_LABEL = {
  CARTA_PRESENTACION: 'Carta de Presentación',
  CONVENIO: 'Convenio',
  INFORME_FINAL: 'Informe Final',
  OTRO: 'Otro',
}

const TIPO_COLOR = {
  CARTA_PRESENTACION: 'bg-blue-100 text-blue-700',
  CONVENIO: 'bg-green-100 text-green-700',
  INFORME_FINAL: 'bg-purple-100 text-purple-700',
  OTRO: 'bg-slate-100 text-slate-600',
}

const DocumentosPage = () => {
  const { success, error } = useNotification()
  const [modalOpen, setModalOpen] = useState(false)

  const { data: solicitudes } = useFetch(getMisSolicitudes)

  const activa = solicitudes?.find(
    (s) => s.estado === 'EN_CURSO' || s.estado === 'APROBADA'
  )

  const { data: documentos, loading, refetch } = useFetch(
    () =>
      activa
        ? getDocumentosBySolicitud(activa.id)
        : Promise.resolve({ data: [] }),
    [activa?.id]
  )

  const handleEliminar = async (id) => {
    if (!window.confirm('¿Eliminar este documento?')) return

    try {
      await deleteDocumento(id)
      success('Documento eliminado')
      refetch()
    } catch {
      error('Error al eliminar')
    }
  }

  return (
    <MainLayout title="Mis Documentos">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              Documentos
            </h2>

            <p className="text-slate-500 text-sm">
              Gestiona los documentos de tu práctica
            </p>
          </div>

          {activa && (
            <Button onClick={() => setModalOpen(true)}>
              + Subir documento
            </Button>
          )}
        </div>

        {!activa && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-sm text-yellow-700">
            ⚠️ No tienes una práctica activa. Los documentos se asocian a una
            práctica en curso.
          </div>
        )}

        {/* Lista de documentos */}
        {loading ? (
          <p className="text-slate-400 text-sm">
            Cargando documentos...
          </p>
        ) : documentos?.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <p className="text-4xl mb-3">📁</p>

            <p className="text-slate-400 text-sm">
              No hay documentos subidos aún.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {documentos?.map((doc) => (
              <div
                key={doc.id}
                className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <span className="text-3xl">📄</span>

                  <div>
                    <p className="font-medium text-slate-800">
                      {doc.nombre || 'Documento'}
                    </p>

                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className={`text-xs font-semibold px-2 py-0.5 rounded-full ${TIPO_COLOR[doc.tipo]}`}
                      >
                        {TIPO_LABEL[doc.tipo] || doc.tipo}
                      </span>

                      <span className="text-xs text-slate-400">
                        {formatDate(doc.fechaSubida)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={doc.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm text-blue-600 hover:underline font-medium"
                  >
                    Ver
                  </a>

                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => handleEliminar(doc.id)}
                  >
                    Eliminar
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal de subida */}
        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title="Subir documento"
        >
          {activa && (
            <SubidaDocumentos
              solicitudId={activa.id}
              onSuccess={() => {
                setModalOpen(false)
                refetch()
              }}
            />
          )}
        </Modal>
      </div>
    </MainLayout>
  )
}

export default DocumentosPage