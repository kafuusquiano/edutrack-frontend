// src/features/curriculum/pages/TalentoPage.jsx
// Directorio de talento: estudiantes de la institución que eligieron mostrar su CV a las empresas
import { useMemo, useState } from 'react'
import { Search, Users } from 'lucide-react'
import MainLayout from '../../../shared/layout/MainLayout'
import { getTalento } from '../api/cvApi'
import useFetch from '../../../shared/hooks/useFetch'
import { formatFechaLarga } from '../../../shared/utils/presentacion'
import { Avatar, EncabezadoPagina, EstadoError, EstadoVacio, Panel } from '../../../shared/ui'
import BotonVerCv from '../components/BotonVerCv'
import './TalentoPage.css'
import { t } from '../../../shared/i18n'

const TarjetaTalento = ({ estudiante: e }) => (
  <li className="tal-ficha">
    <div className="tal-ficha__franja">{t('Estudiante')}</div>
    <div className="tal-ficha__cuerpo">
      <Avatar nombre={e.nombre} foto={e.fotoPerfil} tamano="lg" className="ui-avatar--estudiante" decorativo />
      <div className="tal-ficha__textos">
        <h2 className="tal-ficha__nombre">{e.nombre}</h2>
        <p className="tal-ficha__carrera">
          {e.carrera || t('Carrera no indicada')}{e.ciclo ? ` · ${t('{{ciclo}}.º ciclo', { ciclo: e.ciclo })}` : ''}
        </p>
        <p className="tal-ficha__fecha">{t('CV actualizado el {{fecha}}', { fecha: formatFechaLarga(e.cvActualizado) })}</p>
      </div>
    </div>
    <div className="tal-ficha__pie"><BotonVerCv estudianteId={e.estudianteId} nombre={e.nombre} anchoCompleto /></div>
  </li>
)

const TalentoPage = () => {
  const { data: talento, loading, error, refetch } = useFetch(getTalento, [], { silencioso: true })
  const [busqueda, setBusqueda] = useState('')

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    return (talento || []).filter(e =>
      !q || e.nombre?.toLowerCase().includes(q) || e.carrera?.toLowerCase().includes(q))
  }, [talento, busqueda])

  const total = talento?.length || 0

  return (
    <MainLayout title="Talento">
      <div className="tal">
        <EncabezadoPagina titulo="Talento"
          descripcion="Estudiantes de la institución que eligieron mostrar su CV a las empresas." />

        {total > 0 && (
          <div className="tal-barra">
            <label className="tal-buscar">
              <Search size={16} aria-hidden="true" />
              <input type="search" placeholder={t('Buscar por nombre o carrera')} value={busqueda}
                onChange={e => setBusqueda(e.target.value)} aria-label={t('Buscar estudiantes')} />
            </label>
            <p className="tal-total" aria-live="polite">
              {busqueda ? t('{{n}} de {{total}}', { n: filtrados.length, total }) : t('{{count}} estudiantes', { count: total })}
            </p>
          </div>
        )}

        {error && !talento ? <Panel><EstadoError onReintentar={refetch}>{error}</EstadoError></Panel>
          : loading && !talento ? <div className="tal-cargando" role="status" aria-label={t('Cargando estudiantes')} />
          : filtrados.length === 0 ? (
            <Panel>
              <EstadoVacio icono={Users} titulo={busqueda ? 'Ningún estudiante coincide' : 'Aún no hay estudiantes con el CV visible'}>
                {busqueda ? 'Prueba con otro nombre o carrera.' : 'Aparecerán aquí cuando un estudiante marque en su perfil «Visible para las empresas de mi institución».'}
              </EstadoVacio>
            </Panel>
          ) : (
            <ul className="tal-grilla">
              {filtrados.map(e => <TarjetaTalento key={e.estudianteId} estudiante={e} />)}
            </ul>
          )}
      </div>
    </MainLayout>
  )
}

export default TalentoPage
