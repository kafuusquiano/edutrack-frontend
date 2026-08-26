// src/features/evaluaciones/pages/EvaluacionesPage.jsx
import { useState } from 'react'
import MainLayout from '../../../components/layout/MainLayout'
import Modal from '../../../components/common/Modal/Modal'
import Button from '../../../components/common/Button/Button'
import FormularioEvaluacion from '../components/FormularioEvaluacion'
import { getMisSolicitudes } from '../../../api/solicitudApi'
import useFetch from '../../../hooks/useFetch'
import { useAuthContext } from '../../../features/auth/AuthContext'
import { ROLES } from '../../../utils/constants'
import './EvaluacionesPage.css'

const EvaluacionesPage = () => {
  const { user } = useAuthContext()
  const [modalEval, setModalEval] = useState(null)
  const { data: solicitudes, loading } = useFetch(getMisSolicitudes)

  const finalizadas = solicitudes?.filter(s => s.estado === 'FINALIZADA') || []

  return (
    <MainLayout title="Evaluaciones">
      <div className="evaluaciones-page">

        <div>
          <h2 className="evaluaciones-header__title">Evaluaciones</h2>
          <p className="evaluaciones-header__subtitle">
            {user?.rol === ROLES.EMPRESA
              ? 'Evalúa el desempeño de tus practicantes'
              : 'Evalúa tu experiencia en las empresas'}
          </p>
        </div>

        {loading ? (
          <p className="evaluaciones-loading">Cargando...</p>
        ) : finalizadas.length === 0 ? (
          <div className="evaluaciones-empty">
            <span className="evaluaciones-empty__icon">📋</span>
            <p className="evaluaciones-empty__text">
              No hay prácticas finalizadas pendientes de evaluación.
            </p>
          </div>
        ) : (
          <div className="evaluaciones-lista">
            {finalizadas.map(s => (
              <div key={s.id} className="evaluacion-card">
                <div>
                  <p className="evaluacion-card__nombre">{s.empresa?.nombre}</p>
                  <p className="evaluacion-card__sub">Práctica finalizada</p>
                </div>
                <Button
                  size="sm"
                  onClick={() => setModalEval(s)}
                  disabled={s.evaluada}
                >
                  {s.evaluada ? 'Ya evaluada' : 'Evaluar'}
                </Button>
              </div>
            ))}
          </div>
        )}

        <Modal
          isOpen={!!modalEval}
          onClose={() => setModalEval(null)}
          title="Formulario de Evaluación"
        >
          {modalEval && (
            <FormularioEvaluacion
              solicitudId={modalEval.id}
              tipo={user?.rol === ROLES.EMPRESA
                ? 'EMPRESA_A_ESTUDIANTE'
                : 'ESTUDIANTE_A_EMPRESA'}
              onSuccess={() => setModalEval(null)}
            />
          )}
        </Modal>

      </div>
    </MainLayout>
  )
}

export default EvaluacionesPage