import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { getWithdrawals, requestWithdrawal } from '../../api/partner';
import { Card, Badge, Button, Modal, Spinner } from '../../components/common/index.jsx';
import { colors } from '../../theme/index.js';

export default function Withdrawals() {
  const [data, setData] = useState({ balance: 0, withdrawals: [] });
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ amount: '', bank_name: '', clabe: '', account_number: '' });
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    getWithdrawals().then(setData).catch(() => toast.error('Error cargando retiros')).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    if (!form.amount || !form.bank_name || !form.clabe) { toast.error('Completa todos los campos'); return; }
    if (form.clabe.length !== 18 || !/^\d+$/.test(form.clabe)) { toast.error('CLABE debe tener 18 dígitos'); return; }
    if (parseFloat(form.amount) < 50) { toast.error('Monto mínimo de retiro: $50'); return; }
    if (parseFloat(form.amount) > data.balance) { toast.error('Saldo insuficiente'); return; }

    setSubmitting(true);
    try {
      await requestWithdrawal(form);
      toast.success('Solicitud de retiro enviada. Se procesará en 1-3 días hábiles.');
      setShowModal(false);
      setForm({ amount: '', bank_name: '', clabe: '', account_number: '' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Error al solicitar retiro');
    } finally { setSubmitting(false); }
  };

  const statusBadge = s => {
    const map = { pending: 'warning', approved: 'info', completed: 'success', rejected: 'error' };
    const labels = { pending: 'Pendiente', approved: 'Aprobado', completed: 'Completado', rejected: 'Rechazado' };
    return <Badge variant={map[s]}>{labels[s] || s}</Badge>;
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><Spinner size="lg" /></div>;

  return (
    <div style={s.page}>
      <h1 style={s.title}>Retiros</h1>

      {/* Balance */}
      <div style={s.balanceCard}>
        <div>
          <p style={s.balanceLabel}>Saldo disponible</p>
          <p style={s.balanceAmount}>${data.balance?.toFixed(2)} <span style={s.currency}>MXN</span></p>
          <p style={s.balanceSub}>Mínimo de retiro: $50.00 · Tiempo: 1-3 días hábiles</p>
        </div>
        <Button variant="primary" onClick={() => setShowModal(true)} disabled={data.balance < 50}>
          💸 Solicitar retiro
        </Button>
      </div>

      {/* Historial */}
      <Card title="Historial de retiros">
        {data.withdrawals.length === 0 ? (
          <div style={s.empty}>
            <span style={{ fontSize: '2.5rem' }}>💳</span>
            <p>Aún no has solicitado retiros.</p>
          </div>
        ) : (
          <table style={s.table}>
            <thead>
              <tr style={s.thead}>
                <th style={s.th}>Fecha</th>
                <th style={s.th}>Monto</th>
                <th style={s.th}>Banco</th>
                <th style={s.th}>CLABE</th>
                <th style={s.th}>Estado</th>
              </tr>
            </thead>
            <tbody>
              {data.withdrawals.map((w, i) => (
                <tr key={w.id} style={i % 2 === 0 ? s.trEven : s.trOdd}>
                  <td style={s.td}>{new Date(w.requested_at).toLocaleDateString('es-MX')}</td>
                  <td style={{ ...s.td, fontWeight: 700, color: colors.success }}>${w.amount}</td>
                  <td style={s.td}>{w.bank_name}</td>
                  <td style={s.td}>****{w.clabe?.slice(-4)}</td>
                  <td style={s.td}>{statusBadge(w.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      {/* Modal solicitar */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Solicitar retiro">
        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
          <Field label="Monto a retirar (MXN)" name="amount" type="number" value={form.amount} onChange={handle} placeholder="Ej: 500" max={data.balance} />
          <Field label="Nombre del banco" name="bank_name" value={form.bank_name} onChange={handle} placeholder="BBVA, Santander, HSBC..." />
          <Field label="CLABE interbancaria (18 dígitos)" name="clabe" value={form.clabe} onChange={handle} placeholder="000000000000000000" maxLength={18} />
          <Field label="No. de cuenta (opcional)" name="account_number" value={form.account_number} onChange={handle} placeholder="Número de cuenta" />
          <p style={{ fontSize: '0.8rem', color: colors.textSecondary, margin: 0 }}>
            🔒 Tus datos bancarios son seguros y cifrados.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
            <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>Cancelar</Button>
            <Button type="submit" variant="primary" loading={submitting}>Enviar solicitud</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function Field({ label, name, type = 'text', value, onChange, placeholder, max, maxLength }) {
  return (
    <div>
      <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#444', display: 'block', marginBottom: '0.3rem' }}>{label}</label>
      <input type={type} name={name} value={value} onChange={onChange} placeholder={placeholder}
        max={max} maxLength={maxLength}
        style={{ width: '100%', padding: '0.65rem 0.9rem', border: '1.5px solid #d0d0e0', borderRadius: '8px', fontSize: '0.95rem', boxSizing: 'border-box' }} />
    </div>
  );
}

const s = {
  page: { display: 'flex', flexDirection: 'column', gap: '1.5rem' },
  title: { fontSize: '1.6rem', fontWeight: 800, color: colors.primary, margin: 0 },
  balanceCard: { background: `linear-gradient(135deg, ${colors.primary}, #2d2d4e)`, borderRadius: '16px', padding: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' },
  balanceLabel: { color: 'rgba(255,255,255,0.7)', margin: '0 0 0.25rem', fontSize: '0.875rem' },
  balanceAmount: { color: '#fff', fontSize: '2.2rem', fontWeight: 800, margin: 0 },
  currency: { fontSize: '1rem', fontWeight: 400, color: 'rgba(255,255,255,0.7)' },
  balanceSub: { color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem', margin: '0.5rem 0 0' },
  empty: { textAlign: 'center', padding: '2rem', color: colors.textSecondary },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' },
  thead: { background: colors.bgPage },
  th: { textAlign: 'left', padding: '0.6rem 1rem', fontWeight: 600, color: colors.textSecondary },
  td: { padding: '0.6rem 1rem', color: colors.textPrimary },
  trEven: { background: '#fff' },
  trOdd: { background: '#fafbfc' },
};
