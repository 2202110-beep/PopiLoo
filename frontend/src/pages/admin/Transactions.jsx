import { useState, useEffect } from 'react';
import { getAllTransactions } from '../../api/admin';
import { Badge, Spinner } from '../../components/common/index.jsx';
import { colors } from '../../theme/index.js';

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllTransactions()
      .then(setTransactions)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const typeBadge = (type) => {
    const map = { recharge: 'success', payment: 'info', refund: 'warning', commission: 'default' };
    const labels = { recharge: 'Recarga', payment: 'Pago', refund: 'Reembolso', commission: 'Comisión' };
    return <Badge variant={map[type]}>{labels[type] || type}</Badge>;
  };

  return (
    <div style={s.page}>
      <h1 style={s.title}>Transacciones</h1>
      {loading ? <div style={s.center}><Spinner /></div> : (
        <div style={s.tableWrap}>
          <table style={s.table}>
            <thead>
              <tr style={s.thead}>
                <th style={s.th}>Usuario</th>
                <th style={s.th}>Tipo</th>
                <th style={s.th}>Monto</th>
                <th style={s.th}>Saldo tras op.</th>
                <th style={s.th}>Método</th>
                <th style={s.th}>Descripción</th>
                <th style={s.th}>Fecha</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t, i) => (
                <tr key={t.id} style={i % 2 === 0 ? s.trEven : s.trOdd}>
                  <td style={s.td}>{t.user_email}</td>
                  <td style={s.td}>{typeBadge(t.transaction_type)}</td>
                  <td style={{ ...s.td, color: t.amount > 0 ? colors.success : colors.error, fontWeight: 700 }}>
                    {t.amount > 0 ? '+' : ''}${Math.abs(t.amount).toFixed(2)}
                  </td>
                  <td style={s.td}>${t.balance_after?.toFixed(2)}</td>
                  <td style={s.td}>{t.payment_method || '—'}</td>
                  <td style={{ ...s.td, maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.description}</td>
                  <td style={s.td}>{new Date(t.created_at).toLocaleString('es-MX')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const s = {
  page: { display: 'flex', flexDirection: 'column', gap: '1.25rem' },
  title: { fontSize: '1.6rem', fontWeight: 800, color: colors.primary, margin: 0 },
  center: { display: 'flex', justifyContent: 'center', padding: '3rem' },
  tableWrap: { background: '#fff', borderRadius: '12px', border: `1px solid ${colors.border}`, overflow: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' },
  thead: { background: colors.bgPage },
  th: { textAlign: 'left', padding: '0.75rem 1rem', fontWeight: 600, color: colors.textSecondary, whiteSpace: 'nowrap' },
  td: { padding: '0.65rem 1rem', color: colors.textPrimary },
  trEven: { background: '#fff' },
  trOdd: { background: '#fafbfc' },
};
