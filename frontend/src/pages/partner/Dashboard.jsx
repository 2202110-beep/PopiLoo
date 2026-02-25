import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import toast from 'react-hot-toast';
import { getDashboardStats } from '../../api/partner.js';
import { StatCard, Card, Badge, Button, Skeleton } from '../../components/common/index.jsx';
import { colors, radius, shadow } from '../../theme/index.js';

function StarRating({ value = 0 }) {
  return (
    <span style={{ display: 'inline-flex', gap: '2px' }}>
      {[1, 2, 3, 4, 5].map((s) => (
        <span key={s} style={{ fontSize: '14px', color: s <= Math.round(value) ? '#f59e0b' : '#d1d5db' }}>
          ★
        </span>
      ))}
    </span>
  );
}

const MOCK_STATS = {
  business_name: 'Mi Negocio',
  business_status: 'approved',
  today_visits: 24,
  monthly_revenue: 1840.50,
  avg_rating: 4.3,
  total_reviews: 67,
  today_visits_change: 12,
  monthly_revenue_change: 8.5,
  avg_rating_change: 0.2,
  revenue_chart: Array.from({ length: 30 }, (_, i) => ({
    day: `${i + 1}`,
    income: Math.floor(Math.random() * 150) + 30,
  })),
  recent_reviews: [
    { id: 1, author: 'María G.', rating: 5, text: 'Muy limpio y bien mantenido!', date: '2024-01-15' },
    { id: 2, author: 'Carlos R.', rating: 4, text: 'Buen servicio aunque un poco caro.', date: '2024-01-14' },
    { id: 3, author: 'Ana L.', rating: 5, text: 'Excelente, muy accesible.', date: '2024-01-13' },
  ],
};

export default function PartnerDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await getDashboardStats();
        setStats(data);
      } catch {
        setStats(MOCK_STATS);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const statusVariant = {
    approved: 'success',
    pending: 'warning',
    rejected: 'error',
    suspended: 'error',
  };

  const statusLabel = {
    approved: 'Activo',
    pending: 'Pendiente de aprobación',
    rejected: 'Rechazado',
    suspended: 'Suspendido',
  };

  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '16px',
    marginBottom: '24px',
  };

  const twoColStyle = {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr',
    gap: '20px',
    marginBottom: '24px',
  };

  const reviewCardStyle = {
    padding: '16px',
    borderRadius: radius.md,
    border: `1px solid ${colors.border}`,
    background: '#fafbfc',
  };

  const quickActionsStyle = {
    display: 'flex',
    gap: '12px',
    flexWrap: 'wrap',
  };

  const customTooltipStyle = {
    background: colors.white,
    border: `1px solid ${colors.border}`,
    borderRadius: radius.md,
    padding: '10px 14px',
    boxShadow: shadow.sm,
    fontSize: '13px',
  };

  function CustomTooltip({ active, payload, label }) {
    if (active && payload?.length) {
      return (
        <div style={customTooltipStyle}>
          <p style={{ margin: '0 0 4px 0', fontWeight: 600, color: colors.textSecondary }}>Día {label}</p>
          <p style={{ margin: 0, color: colors.success, fontWeight: 700 }}>
            ${payload[0].value.toFixed(2)}
          </p>
        </div>
      );
    }
    return null;
  }

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '28px' }}>
        {loading ? (
          <>
            <Skeleton width="280px" height="28px" style={{ marginBottom: '8px' }} />
            <Skeleton width="160px" height="20px" />
          </>
        ) : (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 800, color: colors.textPrimary }}>
                ¡Hola, {stats?.business_name || 'Locatario'}! 👋
              </h1>
              <Badge
                variant={statusVariant[stats?.business_status] || 'default'}
                text={statusLabel[stats?.business_status] || 'Desconocido'}
              />
            </div>
            <p style={{ margin: '6px 0 0 0', fontSize: '14px', color: colors.textSecondary }}>
              Aquí está el resumen de tu negocio de hoy
            </p>
          </>
        )}
      </div>

      {/* Stat Cards */}
      <div style={gridStyle}>
        <StatCard
          icon="👥"
          title="Visitas hoy"
          value={loading ? '—' : stats?.today_visits ?? 0}
          change={stats?.today_visits_change}
          trend={stats?.today_visits_change >= 0 ? 'up' : 'down'}
          loading={loading}
        />
        <StatCard
          icon="💰"
          title="Ingresos del mes"
          value={loading ? '—' : `$${(stats?.monthly_revenue ?? 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}`}
          change={stats?.monthly_revenue_change}
          trend={stats?.monthly_revenue_change >= 0 ? 'up' : 'down'}
          loading={loading}
        />
        <StatCard
          icon="⭐"
          title="Calificación promedio"
          value={loading ? '—' : (stats?.avg_rating ?? 0).toFixed(1)}
          change={stats?.avg_rating_change}
          trend={stats?.avg_rating_change >= 0 ? 'up' : 'down'}
          loading={loading}
        />
        <StatCard
          icon="💬"
          title="Total reseñas"
          value={loading ? '—' : stats?.total_reviews ?? 0}
          loading={loading}
        />
      </div>

      {/* Chart + Reviews */}
      <div style={twoColStyle}>
        <Card title="Ingresos últimos 30 días" subtitle="Ingresos diarios en pesos MXN">
          {loading ? (
            <Skeleton height="200px" />
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={stats?.revenue_chart || []} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={colors.primary} stopOpacity={0.2} />
                    <stop offset="95%" stopColor={colors.primary} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 11, fill: colors.textMuted }}
                  interval={4}
                />
                <YAxis tick={{ fontSize: 11, fill: colors.textMuted }} />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="income"
                  stroke={colors.primary}
                  strokeWidth={2}
                  fill="url(#incomeGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card title="Últimas reseñas">
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} height="70px" borderRadius="8px" />
              ))}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {(stats?.recent_reviews || []).map((review) => (
                <div key={review.id} style={reviewCardStyle}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ fontSize: '13px', fontWeight: 600, color: colors.textPrimary }}>
                      {review.author}
                    </span>
                    <StarRating value={review.rating} />
                  </div>
                  <p style={{ margin: 0, fontSize: '12px', color: colors.textSecondary, lineHeight: 1.5 }}>
                    {review.text}
                  </p>
                  <span style={{ fontSize: '11px', color: colors.textMuted, marginTop: '4px', display: 'block' }}>
                    {new Date(review.date).toLocaleDateString('es-MX')}
                  </span>
                </div>
              ))}
              {(!stats?.recent_reviews || stats.recent_reviews.length === 0) && (
                <p style={{ margin: 0, fontSize: '13px', color: colors.textMuted, textAlign: 'center', padding: '20px 0' }}>
                  Aún no tienes reseñas
                </p>
              )}
            </div>
          )}
        </Card>
      </div>

      {/* Quick Actions */}
      <Card title="Acciones rápidas">
        <div style={quickActionsStyle}>
          <Button variant="primary" onClick={() => navigate('/partner/qr')} size="md">
            📱 Ver código QR
          </Button>
          <Button variant="secondary" onClick={() => navigate('/partner/bathroom')} size="md">
            🚽 Gestionar Baño
          </Button>
          <Button variant="secondary" onClick={() => navigate('/partner/withdrawals')} size="md">
            💰 Solicitar Retiro
          </Button>
          <Button variant="secondary" onClick={() => navigate('/partner/reviews')} size="md">
            ⭐ Ver Reseñas
          </Button>
        </div>
      </Card>
    </div>
  );
}
