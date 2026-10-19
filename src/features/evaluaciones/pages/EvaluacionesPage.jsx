// src/features/evaluaciones/pages/EvaluacionesPage.jsx
// Prácticas finalizadas por evaluar. La empresa (o su supervisor) evalúa al practicante; el estudiante, a la empresa.
import { useState } from 'react'
import { Star } from 'lucide-react'
import MainLayout from '../../../shared/layout/MainLayout'
import FormularioEvaluacion from '../components/FormularioEvaluacion'
import { getMisSolicitudes } from '../../solicitudes'
import useFetch from '../../../shared/hooks/useFetch'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { formatDate } from '../../../shared/utils/formatDate'
import { ROLES } from '../../../config/constants'
import { Avatar, Boton, Dialogo, EncabezadoPagina, Estado, Filtros, Panel, Tabla } from '../../../shared/ui'
import './EvaluacionesPage.css'
import { t } from '../../../shared/i18n'

const Puntaje = ({ valor }) => {
  const redondo = Math.round(valor)
  return (
    <span className="evp-puntaje" role="img" aria-label={t('Promedio {{valor}} de 5', { valor: Number(valor).toFixed(1) })}>
      {[1, 2, 3, 4, 5].map(n => <Star key={n} size={14} aria-hidden="true" className={n <= redondo ? 'es-llena' : undefined} />)}
      <span aria-hidden="true">{Number(valor).toFixed(1)}</span>
    </span>
  )
}

const EvaluacionesPage = () => {
  const { user } = useAuthContext()
  const [modalEval, setModalEval] = useState(null)
  const [filtro, setFiltro] = useState('todas')
  const { data: solicitudes, loading, error, refetch } = useFetch(getMisSolicitudes, [], { silencioso: true })

  const finalizadas = solicitudes?.filter(s => s.estado === 'FINALIZADA') || []
  const pendientes  = finalizadas.filter(s => !s.evaluada)
  const evaluadas   = finalizadas.filter(s =>  s.evaluada)
  const filas = filtro === 'pendiente' ? pendientes : filtro === 'evaluada' ? evaluadas : finalizadas

  // El supervisor evalúa al practicante en nombre de la empresa
  const isEmpresa = user?.rol === ROLES.EMPRESA || user?.rol === ROLES.SUPERVISOR_EMPRESA
  // A quién se evalúa: la empresa ve al estudiante; el estudiante, a la empresa
  const evaluado = (s) => (isEmpresa ? s.estudiante?.nombre : s.empresa?.nombre) || '—'
  const cargando = loading && !solicitudes

  return (
    <MainLayout title="Evaluaciones">
      <div className="evp">
        <EncabezadoPagina titulo="Evaluaciones"
          descripcion={isEmpresa ? 'Evalúa el desempeño de tus practicantes al terminar su práctica.' : 'Evalúa tu experiencia en la empresa al terminar tu práctica.'} />

        <Panel relleno={false}>
          {finalizadas.length > 0 && (
            <div className="evp-filtros">
              <Filtros etiqueta="Filtrar evaluaciones" valor={filtro} onCambiar={setFiltro} opciones={[
                { valor: 'todas', etiqueta: 'Todas', conteo: finalizadas.length },
                { valor: 'pendiente', etiqueta: 'Pendientes', conteo: pendientes.length },
                { valor: 'evaluada', etiqueta: 'Evaluadas', conteo: evaluadas.length },
              ]} />
            </div>
          )}
          <Tabla etiqueta="Evaluaciones" filas={filas} cargando={cargando}
            error={solicitudes ? null : error} onReintentar={refetch}
            vacio={finalizadas.length === 0
              ? { titulo: 'Sin prácticas para evaluar', texto: 'Las prácticas finalizadas aparecerán aquí para evaluarlas.' }
              : { titulo: filtro === 'pendiente' ? 'No hay evaluaciones pendientes' : 'No hay evaluaciones completadas' }}
            columnas={[
              {
                clave: 'evaluado', etiqueta: isEmpresa ? 'Practicante' : 'Empresa', principal: true,
                render: s => (
                  <span className="evp-persona">
                    <Avatar nombre={evaluado(s)} tamano="sm" className={isEmpresa ? 'ui-avatar--estudiante' : undefined} decorativo />
                    {evaluado(s)}
                  </span>
                ),
              },
              { clave: 'periodo', etiqueta: 'Periodo', render: s => <span className="evp-tabular">{formatDate(s.fechaInicio)} — {formatDate(s.fechaFin)}</span> },
              {
                clave: 'estado', etiqueta: 'Evaluación',
                render: s => !s.evaluada ? <Estado icono tono="pendiente">Pendiente</Estado>
                  : s.puntajePromedio != null ? <Puntaje valor={s.puntajePromedio} /> : <Estado icono tono="ok">Evaluada</Estado>,
              },
              {
                clave: 'accion', etiqueta: 'Acción', alinear: 'fin',
                render: s => !s.evaluada
                  ? <Boton tamano="sm" icono={Star} onClick={() => setModalEval(s)} aria-label={t('Evaluar a {{nombre}}', { nombre: evaluado(s) })}>Evaluar</Boton>
                  : <span className="evp-hecho">{t('Enviada')}</span>,
              },
            ]} />
        </Panel>
      </div>

      <Dialogo abierto={Boolean(modalEval)} onCerrar={() => setModalEval(null)} titulo="Evaluar la práctica"
        descripcion={modalEval ? `${formatDate(modalEval.fechaInicio)} — ${formatDate(modalEval.fechaFin)}` : undefined}>
        {modalEval && (
          <FormularioEvaluacion
            solicitudId={modalEval.id}
            evaluadoNombre={evaluado(modalEval)}
            tipo={isEmpresa ? 'EMPRESA_A_ESTUDIANTE' : 'ESTUDIANTE_A_EMPRESA'}
            onSuccess={() => { setModalEval(null); refetch() }}
          />
        )}
      </Dialogo>
    </MainLayout>
  )
}

export default EvaluacionesPage
