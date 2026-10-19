// src/features/admin/pages/AdminInstitucionPage.jsx
// Configuración de la institución: nombre y horas requeridas; el código de registro es de solo lectura
import { useEffect, useState } from 'react'
import { Copy, Save } from 'lucide-react'
import MainLayout from '../../../shared/layout/MainLayout'
import { getInstitucion, updateInstitucion } from '../api/adminApi'
import { useNotification } from '../../../shared/context/NotificationContext'
import { useAuthContext } from '../../../shared/sesion/AuthContext'
import { Boton, Campo, EncabezadoPagina, EstadoError, Panel } from '../../../shared/ui'
import './AdminPages.css'
import { t } from '../../../shared/i18n'

const AdminInstitucionPage = () => {
  const { success, error } = useNotification()
  const { updateUser }     = useAuthContext()
  const [institucion, setInstitucion] = useState(null)
  const [errorCarga,  setErrorCarga]  = useState('')
  const [form,        setForm]        = useState({ nombre: '', horasRequeridas: '' })
  const [guardando,   setGuardando]   = useState(false)

  const cargar = () => {
    setErrorCarga('')
    getInstitucion()
      .then(res => {
        const i = res.data.data
        setInstitucion(i)
        setForm({ nombre: i.nombre, horasRequeridas: String(i.horasRequeridas) })
      })
      .catch(err => setErrorCarga(err.response?.data?.message || 'No se pudo cargar la institución'))
  }
  useEffect(cargar, [])

  const onChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const guardar = async (e) => {
    e.preventDefault()
    const horas = Number(form.horasRequeridas)
    if (!form.nombre.trim())                         { error('El nombre es obligatorio'); return }
    if (!Number.isInteger(horas) || horas < 1 || horas > 2000) { error('Las horas deben estar entre 1 y 2000'); return }
    setGuardando(true)
    try {
      const res = await updateInstitucion({ nombre: form.nombre.trim(), horasRequeridas: horas })
      const i = res.data.data
      setInstitucion(i)
      // Refresca el nombre de la barra superior sin volver a iniciar sesión
      updateUser({ institucionNombre: i.nombre, horasRequeridas: i.horasRequeridas })
      success('Institución actualizada')
    } catch (err) {
      error(err.response?.data?.message || 'No se pudo guardar')
    } finally { setGuardando(false) }
  }

  const copiarCodigo = async () => {
    try {
      await navigator.clipboard.writeText(institucion.codigo)
      success('Código copiado')
    } catch {
      error('No se pudo copiar el código')
    }
  }

  return (
    <MainLayout title="Institución">
      <div className="adm adm--angosto">
        <EncabezadoPagina titulo="Institución" descripcion="Datos generales y reglas de las prácticas de tu institución." />

        {errorCarga && !institucion ? <Panel><EstadoError onReintentar={cargar}>{errorCarga}</EstadoError></Panel>
          : !institucion ? <div className="adm-cargando" role="status" aria-label={t('Cargando institución')} /> : (
          <>
            <section className="adm-codigo" aria-label={t('Código de registro')}>
              <div className="adm-codigo__franja">{t('Código de registro')}</div>
              <div className="adm-codigo__cuerpo">
                <span className="adm-codigo__valor">{institucion.codigo}</span>
                <Boton tamano="sm" variante="secundario" icono={Copy} onClick={copiarCodigo}>Copiar</Boton>
              </div>
              <p className="adm-codigo__nota">{t('Compártelo con tus estudiantes y empresas: lo ingresan al crear su cuenta. No se puede cambiar.')}</p>
            </section>

            <Panel titulo="Datos de la institución">
              <form className="adm-form" onSubmit={guardar} noValidate>
                <Campo etiqueta="Nombre de la institución" name="nombre" value={form.nombre} onChange={onChange} requerido />
                <Campo etiqueta="Horas requeridas por práctica" name="horasRequeridas" type="number" inputMode="numeric" min={1} max={2000}
                  className="adm-horas" value={form.horasRequeridas} onChange={onChange} requerido
                  ayuda="Una práctica solo puede finalizarse al alcanzar estas horas. El cambio aplica a todas las prácticas en curso." />
                <div><Boton type="submit" icono={Save} cargando={guardando}>Guardar cambios</Boton></div>
              </form>
            </Panel>
          </>
        )}
      </div>
    </MainLayout>
  )
}

export default AdminInstitucionPage
