import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { getAdminDashboard } from '../../api/admin';
import { StatCard, Card, Spinner, Badge } from '../../components/common/index.jsx';
import { colors } from '../../theme/index.js';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminDashboard()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={s.center}><Spinner size="lg" /></div>;
  if (!data) return <p style={{ color: colors.error }}>Error cargando datos.</p>;

  const { stats, monthly_revenue, recent_activity, top_bathrooms } = data;

  return (
    <div style={s.page}>
      <h1 style={s.title}>Panel de control</h1>

      {/* KPIs */}
      <div style={s.grid}>
        <StatCard icon="👥" title="Clientes" value={stats.total_users} />
        <StatCard icon="🏪" title="Locatarios" value={stats.total_partners} />
        <StatCard icon="🚽" title="Baños activos" value={stats.active_bathrooms} />
        <StatCard icon="📋" title="Solicitudes pendientes" value={stats.pending_applications}
          alert={stats.pending_applications > 0} />
        <StatCard icon="📅" title="Usos hoy" value={stats.uses_today} />
        <StatCard icon="💰" title="Ingresos hoy" value={`$${stats.revenue_today?.toFixed(2)}`} />
        <StatCard icon="💵" title="Ingresos totales" value={`$${stats.revenue_total?.toFixed(2)}`} />
        <StatCard icon="🏦" title="Comisiones LOO" value={`$${stats.commission_total?.toFixed(2)}`} />
      </div>

      {/* Acciones rápidas */}
      {stats.pending_applications > 0 && (
        <div style={s.alert}>
          <span>⚠️ Tienes <strong>{stats.pending_applications}</strong> solicitudes pendientes de revisión.</span>
          <Link to="/admin/applications" style={s.alertLink}>Revisar ahora →</Link>
        </div>
      )}

      <div style={s.row}>
        {/* Gráfica ingresos */}
        <Card title="Ingresos por mes" style={{ flex: 2 }}>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={monthly_revenue}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `$${v}`} />
              <Tooltip formatter={v => [`$${v.toFixed(2)}`, 'Ingresos']} />
              <Bar dataKey="revenue" fill={colors.primary} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Top baños */}
        <Card title="🏆 Top 5 baños" style={{ flex: 1 }}>
          {top_bathrooms?.map((b, i) => (
            <div key={i} style={s.topRow}>
              <span style={s.topNum}>{i + 1}</span>
              <div style={s.topInfo}>
                <p style={s.topName}>{b.bathroom__title}</p>
                <p style={s.topSub}>{b.bathroom__business__name}</p>
              </div>
              <span style={s.topRev}>${b.total_revenue?.toFixed(0)}</span>
            </div>
          ))}
        </Card>
      </div>

      {/* Actividad reciente */}
      <Card title="Actividad reciente">
        <table style={s.table}>
          <thead>
            <tr style={s.thead}>
              <th style={s.th}>Usuario</th>
              <th style={s.th}>Baño</th>
              <th style={s.th}>Negocio</th>
              <th style={s.th}>Monto</th>
              <th style={s.th}>Fecha</th>
            </tr>
          </thead>
          <tbody>
            {recent_activity?.map((a, i) => (
              <tr key={i} style={i % 2 === 0 ? s.trEven : s.trOdd}>
                <td style={s.td}>{a.user}</td>
                <td style={s.td}>{a.bathroom}</td>
                <td style={s.td}>{a.business}</td>
                <td style={s.td}><strong>${a.amount?.toFixed(2)}</strong></td>
                <td style={s.td}>{new Date(a.date).toLocaleString('es-MX')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

const s = {
  page: { display: 'flex', flexDirection: 'column', gap: '1.5rem' },
  title: { fontSize: '1.6rem', fontWeight: 800, color: colors.primary, margin: 0 },
  center: { display: 'flex', justifyContent: 'center', padding: '4rem' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem' },
  alert: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    background: '#fef3c7', border: '1px solid #fcd34d',
    borderRadius: '10px', padding: '0.75rem 1.25rem',
    fontSize: '0.9rem',
  },
  alertLink: { color: colors.primary, fontWeight: 700 },
  row: { display: 'flex', gap: '1.5rem', flexWrap: 'wrap' },
  topRow: { display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem 0', borderBottom: `1px solid ${colors.border}` },
  topNum: { fontWeight: 800, color: colors.textMuted, width: '20px', fontSize: '0.85rem' },
  topInfo: { flex: 1 },
  topName: { margin: 0, fontWeight: 600, fontSize: '0.875rem', color: colors.textPrimary },
  topSub: { margin: 0, fontSize: '0.75rem', color: colors.textSecondary },
  topRev: { fontWeight: 700, color: colors.success, fontSize: '0.875rem' },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' },
  thead: { background: colors.bgPage },
  th: { textAlign: 'left', padding: '0.5rem 0.75rem', fontWeight: 600, color: colors.textSecondary, whiteSpace: 'nowrap' },
  td: { padding: '0.5rem 0.75rem', color: colors.textPrimary },
  trEven: { background: '#fff' },
  trOdd: { background: colors.bgPage },
};
