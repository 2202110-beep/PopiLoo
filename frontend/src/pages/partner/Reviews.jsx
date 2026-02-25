import { useState, useEffect } from 'react';
import { getPartnerReviews } from '../../api/partner';
import { Card, Spinner } from '../../components/common/index.jsx';
import { colors } from '../../theme/index.js';

const Stars = ({ rating }) => (
  <span>{Array.from({ length: 5 }, (_, i) => (
    <span key={i} style={{ color: i < rating ? '#f59e0b' : '#e2e8f0', fontSize: '1rem' }}>★</span>
  ))}</span>
);

export default function PartnerReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPartnerReviews().then(setReviews).catch(console.error).finally(() => setLoading(false));
  }, []);

  const avg = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : '—';

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><Spinner /></div>;

  return (
    <div style={s.page}>
      <h1 style={s.title}>Reseñas</h1>
      <div style={s.summary}>
        <div style={s.avgBox}>
          <span style={s.avgNum}>{avg}</span>
          <Stars rating={Math.round(parseFloat(avg) || 0)} />
          <span style={{ color: colors.textSecondary, fontSize: '0.875rem' }}>{reviews.length} reseñas</span>
        </div>
      </div>
      {reviews.length === 0 ? (
        <div style={s.empty}><span style={{ fontSize: '3rem' }}>⭐</span><p>Aún no tienes reseñas. ¡Tus primeros clientes te calificarán pronto!</p></div>
      ) : (
        <div style={s.list}>
          {reviews.map(r => (
            <Card key={r.id} style={s.reviewCard}>
              <div style={s.reviewHeader}>
                <div style={s.avatar}>{r.user_name?.[0]?.toUpperCase() || '?'}</div>
                <div>
                  <p style={s.userName}>{r.user_name}</p>
                  <Stars rating={r.rating} />
                </div>
                <span style={s.date}>{new Date(r.created_at).toLocaleDateString('es-MX')}</span>
              </div>
              {r.comment && <p style={s.comment}>"{r.comment}"</p>}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

const s = {
  page: { display: 'flex', flexDirection: 'column', gap: '1.5rem' },
  title: { fontSize: '1.6rem', fontWeight: 800, color: colors.primary, margin: 0 },
  summary: { background: '#fff', borderRadius: '16px', border: `1px solid ${colors.border}`, padding: '1.5rem', display: 'flex' },
  avgBox: { display: 'flex', alignItems: 'center', gap: '0.75rem' },
  avgNum: { fontSize: '2.5rem', fontWeight: 800, color: colors.primary },
  empty: { textAlign: 'center', padding: '3rem', color: colors.textSecondary },
  list: { display: 'flex', flexDirection: 'column', gap: '0.75rem' },
  reviewCard: { padding: '1rem 1.25rem' },
  reviewHeader: { display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' },
  avatar: { width: '36px', height: '36px', borderRadius: '50%', background: colors.primary, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, flexShrink: 0 },
  userName: { margin: 0, fontWeight: 700, fontSize: '0.9rem', color: colors.textPrimary },
  date: { marginLeft: 'auto', fontSize: '0.8rem', color: colors.textMuted },
  comment: { margin: 0, color: colors.textSecondary, fontSize: '0.9rem', fontStyle: 'italic', paddingLeft: '3rem' },
};
