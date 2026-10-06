import PerfilLayout from '../components/PerfilLayout'
import SeccionDatosPersonales from '../components/SeccionDatosPersonales'
import SeccionCV from '../components/SeccionCV'
import { PERFIL_ESTUDIANTE } from '../config/perfilPorRol'

const PerfilEstudiantePage = () => (
  <PerfilLayout {...PERFIL_ESTUDIANTE}>
    <SeccionDatosPersonales ver={PERFIL_ESTUDIANTE.ver} editar={PERFIL_ESTUDIANTE.editar} />
    <SeccionCV />
  </PerfilLayout>
)

export default PerfilEstudiantePage
