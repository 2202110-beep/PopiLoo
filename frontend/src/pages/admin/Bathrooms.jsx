import { useState, useEffect } from 'react';
import { getAdminBathrooms } from '../../api/admin';
import { Badge, Spinner } from '../../components/common/index.jsx';
import { colors } from '../../theme/index.js';

export default function AdminBathrooms() {
  const [bathrooms, setBathrooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    getAdminBathrooms(filter)
      .then(setBathrooms)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [filter]);

  const stars = (n) => '⭐'.repeat(Math.round(n)) || '—';

  return (
    <div style={s.page}>
      <h1 style={s.title}>Baños registrados</h1>
      <div style={s.filters}>
        {['', 'active', 'inactive'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            style={{ ...s.chip, ...(filter === f ? s.chipActive : {}) }}>
            {f === '' ? 'Todos' : f === 'active' ? '✅ Activos' : '⛔ Inactivos'}
          </button>
        ))}
      </div>

      {loading ? <div style={s.center}><Spinner /></div> : (
        <div style={s.tableWrap}>
          <table style={s.table}>
            <thead>
              <tr style={s.thead}>
                <th style={s.th}>Baño</th>
                <th style={s.th}>Negocio</th>
                <th style={s.th}>Locatario</th>
                <th style={s.th}>Precio</th>
                <th style={s.th}>Calificación</th>
                <th style={s.th}>Usos</th>
                <th style={s.th}>Estado</th>
              </tr>
            </thead>
            <tbody>
              {bathrooms.map((b, i) => (
                <tr key={b.id} style={i % 2 === 0 ? s.trEven : s.trOdd}>
                  <td style={s.td}><strong>{b.title}</strong></td>
                  <td style={s.td}>{b.business}</td>
                  <td style={s.td}>{b.partner}</td>
                  <td style={s.td}>${b.price?.toFixed(2)}</td>
                  <td style={s.td}>{stars(b.rating_avg)} ({b.rating_avg?.toFixed(1)})</td>
                  <td style={s.td}>{b.total_uses}</td>
                  <td style={s.td}>
                    <Badge variant={b.is_available && b.business_status === 'approved' ? 'success' : 'error'}>
                      {b.is_available && b.business_status === 'approved' ? 'Disponible' : 'No disponible'}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {bathrooms.length === 0 && <div style={s.empty}>No hay baños con este filtro.</div>}
        </div>
      )}
    </div>
  );
}

const s = {
  page: { display: 'flex', flexDirection: 'column', gap: '1.25rem' },
  title: { fontSize: '1.6rem', fontWeight: 800, color: colors.primary, margin: 0 },
  filters: { display: 'flex', gap: '0.5rem' },
  chip: { padding: '0.4rem 1rem', border: `1.5px solid ${colors.border}`, borderRadius: '20px', background: '#fff', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 600, color: colors.textSecondary },
  chipActive: { background: colors.primary, color: '#fff', borderColor: colors.primary },
  center: { display: 'flex', justifyContent: 'center', padding: '3rem' },
  tableWrap: { background: '#fff', borderRadius: '12px', border: `1px solid ${colors.border}`, overflow: 'hidden' },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' },
  thead: { background: colors.bgPage },
  th: { textAlign: 'left', padding: '0.75rem 1rem', fontWeight: 600, color: colors.textSecondary },
  td: { padding: '0.65rem 1rem', color: colors.textPrimary },
  trEven: { background: '#fff' },
  trOdd: { background: '#fafbfc' },
  empty: { textAlign: 'center', padding: '2rem', color: colors.textSecondary },
};
