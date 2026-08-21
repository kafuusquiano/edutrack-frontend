// Página de evaluaciones
import { useState } from 'react'
import MainLayout from '../../../components/layout/MainLayout'
import Modal from '../../../components/common/Modal/Modal'
import Button from '../../../components/common/Button/Button'
import FormularioEvaluacion from '../components/FormularioEvaluacion'
import { getMisSolicitudes } from '../../../api/solicitudApi'
import useFetch from '../../../hooks/useFetch'
import { useAuthContext } from '../../../features/auth/AuthContext'
import { ROLES } from '../../../utils/constants'

const EvaluacionesPage = () => {
  const { user } = useAuthContext()
  const [modalEval, setModalEval] = useState(null)
  const { data: solicitudes, loading } = useFetch(getMisSolicitudes)

  const finalizadas = solicitudes?.filter(s => s.estado === 'FINALIZADA') || []

  return (
    <MainLayout title="Evaluaciones">
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Evaluaciones</h2>
          <p className="text-slate-500 text-sm">
            {user?.rol === ROLES.EMPRESA
              ? 'Evalúa el desempeño de tus practicantes'
              : 'Evalúa tu experiencia en las empresas'}
          </p>
        </div>

        {loading ? (
          <p className="text-slate-400 text-sm">Cargando...</p>
        ) : finalizadas.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <p className="text-4xl mb-3"></p>
            <p className="text-slate-500 text-sm">
              No hay prácticas finalizadas pendientes de evaluación.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {finalizadas.map(s => (
              <div
                key={s.id}
                className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between"
              >
                <div>
                  <p className="font-medium text-slate-800">{s.empresa?.nombre}</p>
                  <p className="text-sm text-slate-500">Práctica finalizada</p>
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