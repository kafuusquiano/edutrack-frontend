// Documentos de la práctica activa del estudiante: verlos, subir nuevos y eliminar los suyos.
import { useState } from 'react'
import { Eye, FileText, Trash2, Upload } from 'lucide-react'
import MainLayout from '../../../shared/layout/MainLayout'
import SubidaDocumentos from '../components/SubidaDocumentos'
import { getDocumentosBySolicitud, deleteDocumento, getArchivoDocumento } from '../api/documentoApi'
import { abrirArchivo } from '../../../shared/utils/abrirArchivo'
import { getMisSolicitudes } from '../../solicitudes'
import useFetch from '../../../shared/hooks/useFetch'
import { useNotification } from '../../../shared/context/NotificationContext'
import { formatDate } from '../../../shared/utils/formatDate'
import { Aviso, Boton, Dialogo, EncabezadoPagina, Estado, ModalConfirmacion, Panel, Tabla } from '../../../shared/ui'
import './DocumentosPage.css'
import { t } from '../../../shared/i18n'

/* ── Etiqueta y tono por tipo ── */
const TIPO = {
  CARTA_PRESENTACION: { etiqueta: 'Carta de presentación', tono: 'info'   },
  CONVENIO:           { etiqueta: 'Convenio',              tono: 'ok'     },
  INFORME_FINAL:      { etiqueta: 'Informe final',         tono: 'pendiente' },
  OTRO:               { etiqueta: 'Otro',                  tono: 'neutro' },
}

const DocumentosPage = () => {
  const { success, error } = useNotification()
  const [subiendo, setSubiendo] = useState(false)
  const [eliminando, setEliminando] = useState(null)
  const [abriendo, setAbriendo] = useState(null)

  const { data: solicitudes, loading: cargandoS } = useFetch(getMisSolicitudes)
  const activa = solicitudes?.find(s => s.estado === 'EN_CURSO' || s.estado === 'APROBADA')

  const { data: documentos, loading, error: errorCarga, refetch } = useFetch(
    () => activa ? getDocumentosBySolicitud(activa.id) : Promise.resolve({ data: [] }),
    [activa?.id], { silencioso: true }
  )

  // Los documentos son privados: se piden al backend con la sesión en lugar de abrir una URL pública
  const handleVer = async (doc) => {
    setAbriendo(doc.id)
    try {
      await abrirArchivo(() => getArchivoDocumento(doc.id))
    } catch (err) {
      error(err.response?.data?.message || 'No se pudo abrir el documento')
    } finally {
      setAbriendo(null)
    }
  }

  const cargando = cargandoS || (loading && !documentos)
  const lista = documentos || []

  return (
    <MainLayout title="Mis Documentos">
      <div className="docs">
        <EncabezadoPagina titulo="Documentos"
          descripcion={activa ? t('Documentos de tu práctica en {{empresa}}.', { empresa: activa.empresa?.nombre || t('la empresa') }) : 'Documentos de tu práctica.'}
          acciones={activa && <Boton icono={Upload} onClick={() => setSubiendo(true)}>Subir documento</Boton>} />

        {!cargandoS && !activa && (
          <Aviso tono="info" titulo="No tienes una práctica activa">
            Los documentos se asocian a una práctica aprobada o en curso.
          </Aviso>
        )}

        <Panel relleno={false}>
          <Tabla etiqueta="Documentos de la práctica" filas={lista} cargando={cargando}
            error={documentos ? null : errorCarga} onReintentar={refetch}
            vacio={{
              titulo: 'Sin documentos aún',
              texto: activa ? 'Sube tu primer documento con «Subir documento».' : 'Aquí aparecerán cuando tengas una práctica activa.',
            }}
            columnas={[
              {
                clave: 'nombre', etiqueta: 'Documento', principal: true,
                render: d => <span className="docs-nombre"><FileText size={18} aria-hidden="true" /><span>{d.nombre || t('Documento')}</span></span>,
              },
              { clave: 'tipo', etiqueta: 'Tipo', render: d => { const tipo = TIPO[d.tipo] || { etiqueta: d.tipo, tono: 'neutro' }; return <Estado tono={tipo.tono}>{tipo.etiqueta}</Estado> } },
              { clave: 'fechaSubida', etiqueta: 'Subido', render: d => <span className="docs-tabular">{formatDate(d.fechaSubida)}</span> },
              {
                clave: 'acciones', etiqueta: 'Acciones', alinear: 'fin',
                render: d => (
                  <span className="docs-acciones">
                    <Boton tamano="sm" variante="secundario" icono={Eye} cargando={abriendo === d.id} onClick={() => handleVer(d)}>Ver</Boton>
                    <Boton tamano="sm" variante="fantasma" icono={Trash2} className="docs-eliminar"
                      aria-label={t('Eliminar {{nombre}}', { nombre: d.nombre || t('documento') })} onClick={() => setEliminando(d)} />
                  </span>
                ),
              },
            ]} />
        </Panel>
      </div>

      <Dialogo abierto={subiendo} onCerrar={() => setSubiendo(false)} titulo="Subir documento" tamano="sm"
        descripcion="Quedará en los documentos de tu práctica y lo verán tu coordinación y tu empresa.">
        {activa && subiendo && <SubidaDocumentos solicitudId={activa.id} onSuccess={() => { setSubiendo(false); refetch() }} />}
      </Dialogo>

      <ModalConfirmacion abierto={Boolean(eliminando)} onCerrar={() => setEliminando(null)} peligro
        titulo="Eliminar documento" textoConfirmar="Eliminar"
        mensaje={eliminando ? t('«{{nombre}}» se eliminará de tu práctica. No se puede deshacer.', { nombre: eliminando.nombre || t('Documento') }) : ''}
        onConfirmar={async () => {
          try {
            await deleteDocumento(eliminando.id)
          } catch {
            throw new Error('Error al eliminar el documento')
          }
          success('Documento eliminado')
          setEliminando(null)
          refetch()
        }} />
    </MainLayout>
  )
}

export default DocumentosPage
