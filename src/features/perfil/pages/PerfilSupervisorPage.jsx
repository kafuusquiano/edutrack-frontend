import PerfilLayout from '../components/PerfilLayout'
import SeccionDatosPersonales from '../components/SeccionDatosPersonales'
import { PERFIL_SUPERVISOR } from '../config/perfilPorRol'

const PerfilSupervisorPage = () => (
  <PerfilLayout {...PERFIL_SUPERVISOR}>
    <SeccionDatosPersonales ver={PERFIL_SUPERVISOR.ver} editar={PERFIL_SUPERVISOR.editar} />
  </PerfilLayout>
)

export default PerfilSupervisorPage
