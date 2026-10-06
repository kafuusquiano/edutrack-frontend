import PerfilLayout from '../components/PerfilLayout'
import SeccionDatosPersonales from '../components/SeccionDatosPersonales'
import { PERFIL_COORDINADOR } from '../config/perfilPorRol'

const PerfilCoordinadorPage = () => (
  <PerfilLayout {...PERFIL_COORDINADOR}>
    <SeccionDatosPersonales ver={PERFIL_COORDINADOR.ver} editar={PERFIL_COORDINADOR.editar} />
  </PerfilLayout>
)

export default PerfilCoordinadorPage
