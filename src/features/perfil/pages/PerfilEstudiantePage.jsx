import PerfilLayout from '../components/PerfilLayout'
import SeccionDatosPersonales from '../components/SeccionDatosPersonales'
import { PERFIL_ESTUDIANTE } from '../config/perfilPorRol'

const PerfilEstudiantePage = () => (
  <PerfilLayout {...PERFIL_ESTUDIANTE}>
    <SeccionDatosPersonales ver={PERFIL_ESTUDIANTE.ver} editar={PERFIL_ESTUDIANTE.editar} />
  </PerfilLayout>
)

export default PerfilEstudiantePage
