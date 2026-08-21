// Gráfico del dashboard principal
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from 'recharts'

const DashboardChart = ({ data = [], title = '' }) => (
  <div className="bg-white rounded-xl border border-slate-200 p-5">
    {title && <h3 className="text-sm font-semibold text-slate-700 mb-4">{title}</h3>}
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
        <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#94a3b8' }} />
        <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} />
        <Tooltip
          contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
        />
        <Legend />
        <Bar dataKey="valor" fill="#1d4ed8" radius={[4, 4, 0, 0]} name="Cantidad" />
      </BarChart>
    </ResponsiveContainer>
  </div>
)

export default DashboardChart