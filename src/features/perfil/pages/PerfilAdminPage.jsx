import PerfilLayout from '../components/PerfilLayout'
import SeccionDatosPersonales from '../components/SeccionDatosPersonales'
import { PERFIL_ADMIN } from '../config/perfilPorRol'

const PerfilAdminPage = () => (
  <PerfilLayout {...PERFIL_ADMIN}>
    <SeccionDatosPersonales ver={PERFIL_ADMIN.ver} editar={PERFIL_ADMIN.editar} />
  </PerfilLayout>
)

export default PerfilAdminPage
