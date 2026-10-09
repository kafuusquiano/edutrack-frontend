import { useMemo, useState } from 'react'
import MainLayout from '../../../shared/layout/MainLayout'
import { getSolicitudes } from '../../solicitudes'
import { getKPIs } from '../../reportes'
import { getEmpresas } from '../../empresa'
import useFetch from '../../../shared/hooks/useFetch'
import { IconEmpresas, IconPendientes, IconPracticas, IconSolicitudes } from '../components/coordinador/iconos'
import { DashHeader, KpiCard, TabBar } from '../components/coordinador/elementos'
import { TabSolicitudes } from '../components/coordinador/TabSolicitudes'
import { TabEmpresas } from '../components/coordinador/TabEmpresas'
import { TabEstudiantes } from '../components/coordinador/TabEstudiantes'
import { TabResumen } from '../components/coordinador/TabResumen'
import '../../../shared/styles/dashboard.css'
import './CoordinadorDashboard.css'

/* ─────────────────────────────────────────────────────────────
   DASHBOARD PRINCIPAL
   ───────────────────────────────────────────────────────────── */
const CoordinadorDashboard = () => {
  const [tab, setTab] = useState('resumen')

  const { data: kpis,        loading: loadK } = useFetch(getKPIs)
  const { data: solicitudes, loading: loadS } = useFetch(getSolicitudes)
  const { data: empresas,    loading: loadE } = useFetch(getEmpresas)

  const finalizadas = useMemo(
    () => solicitudes?.filter(s => s.estado === 'FINALIZADA').length || 0,
    [solicitudes]
  )

  return (
    <MainLayout title="Panel Coordinador">
      <div className="page">

        <DashHeader />

        {/* KPIs siempre visibles */}
        <div className="cdb-kpi-grid">
          <KpiCard
            icon={<IconSolicitudes />}
            label="Solicitudes totales"
            value={kpis?.total ?? 0}
            sub={`${finalizadas} finalizadas`}
            mod="blue"
            loading={loadK}
          />
          <KpiCard
            icon={<IconPendientes />}
            label="Pendientes de revisar"
            value={kpis?.pendientes ?? 0}
            sub="Requieren acción"
            mod="yellow"
            loading={loadK}
          />
          <KpiCard
            icon={<IconPracticas />}
            label="Prácticas en curso"
            value={kpis?.enCurso ?? 0}
            sub="Estudiantes activos"
            mod="green"
            loading={loadK}
          />
          <KpiCard
            icon={<IconEmpresas />}
            label="Empresas registradas"
            value={loadE ? '—' : (empresas?.length ?? 0)}
            sub={`${kpis?.porVencer ?? 0} convenios por vencer`}
            mod="purple"
            loading={loadE}
          />
        </div>

        {/* Tabs */}
        <TabBar active={tab} onChange={setTab} />

        {/* Contenido por tab */}
        {tab === 'resumen'     && (
          <TabResumen
            solicitudes={solicitudes} loadS={loadS}
            kpis={kpis}              loadK={loadK}
          />
        )}
        {tab === 'solicitudes' && (
          <TabSolicitudes solicitudes={solicitudes} loading={loadS} />
        )}
        {tab === 'empresas'    && (
          <TabEmpresas empresas={empresas} loading={loadE} />
        )}
        {tab === 'estudiantes' && (
          <TabEstudiantes solicitudes={solicitudes} loading={loadS} />
        )}

      </div>
    </MainLayout>
  )
}

export default CoordinadorDashboard