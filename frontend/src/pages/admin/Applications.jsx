import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { getApplications, approveApplication, rejectApplication } from '../../api/admin';
import { Card, Badge, Button, Modal, Spinner } from '../../components/common/index.jsx';
import { colors } from '../../theme/index.js';

const TABS = [
  { key: 'pending', label: 'Pendientes', color: colors.warning },
  { key: 'approved', label: 'Aprobadas', color: colors.success },
  { key: 'rejected', label: 'Rechazadas', color: colors.error },
];

export default function Applications() {
  const [tab, setTab] = useState('pending');
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rejectModal, setRejectModal] = useState(null); // { id, name }
  const [rejectReason, setRejectReason] = useState('');
  const [actionLoading, setActionLoading] = useState(null);

  const load = (status) => {
    setLoading(true);
    getApplications(status)
      .then(setApps)
      .catch(() => toast.error('Error cargando solicitudes'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(tab); }, [tab]);

  const handleApprove = async (id, name) => {
    if (!window.confirm(`¿Aprobar el negocio "${name}"?`)) return;
    setActionLoading(id);
    try {
      await approveApplication(id);
      toast.success(`✅ ${name} aprobado`);
      load(tab);
    } catch { toast.error('Error al aprobar'); }
    finally { setActionLoading(null); }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) { toast.error('Escribe el motivo de rechazo'); return; }
    setActionLoading(rejectModal.id);
    try {
      await rejectApplication(rejectModal.id, rejectReason);
      toast.success('Solicitud rechazada');
      setRejectModal(null);
      setRejectReason('');
      load(tab);
    } catch { toast.error('Error al rechazar'); }
    finally { setActionLoading(null); }
  };

  const statusBadge = (s) => {
    const map = { pending: 'warning', approved: 'success', rejected: 'error', suspended: 'error' };
    const labels = { pending: 'Pendiente', approved: 'Aprobado', rejected: 'Rechazado', suspended: 'Suspendido' };
    return <Badge variant={map[s] || 'default'}>{labels[s] || s}</Badge>;
  };

  return (
    <div style={s.page}>
      <h1 style={s.title}>Solicitudes de negocios</h1>

      {/* Tabs */}
      <div style={s.tabs}>
        {TABS.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            style={{ ...s.tab, ...(tab === t.key ? { ...s.tabActive, borderColor: t.color, color: t.color } : {}) }}>
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={s.center}><Spinner /></div>
      ) : apps.length === 0 ? (
        <div style={s.empty}>
          <span style={{ fontSize: '3rem' }}>📭</span>
          <p>No hay solicitudes {tab === 'pending' ? 'pendientes' : tab === 'approved' ? 'aprobadas' : 'rechazadas'}.</p>
        </div>
      ) : (
        <div style={s.cards}>
          {apps.map(app => (
            <Card key={app.id} style={s.appCard}>
              <div style={s.cardHeader}>
                <div>
                  <h3 style={s.bizName}>{app.name}</h3>
                  <p style={s.bizSub}>{app.partner_name} · {app.partner_email}</p>
                </div>
                <div style={s.badgeRow}>
                  {statusBadge(app.status)}
                  {app.google_verified && <Badge variant="success">✓ Google Maps</Badge>}
                </div>
              </div>

              <div style={s.bizDetails}>
                <span>📍 {app.address}, {app.city}, {app.state}</span>
                {app.phone && <span>📞 {app.phone}</span>}
                {app.website && <span>🌐 <a href={app.website} target="_blank" rel="noreferrer">{app.website}</a></span>}
                <span>📅 Enviado: {new Date(app.submitted_at).toLocaleDateString('es-MX')}</span>
              </div>

              {/* Documentos */}
              {app.documents?.length > 0 && (
                <div style={s.docs}>
                  <p style={s.docsTitle}>Documentos:</p>
                  <div style={s.docsRow}>
                    {app.documents.map(doc => (
                      <a key={doc.id} href={doc.file} target="_blank" rel="noreferrer" style={s.docLink}>
                        📄 {doc.doc_type === 'ine' ? 'INE' : doc.doc_type === 'address_proof' ? 'Comprobante' : 'RFC'}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {app.rejection_reason && (
                <div style={s.rejectNote}>
                  <strong>Motivo de rechazo:</strong> {app.rejection_reason}
                </div>
              )}

              {tab === 'pending' && (
                <div style={s.actions}>
                  <Button
                    variant="primary"
                    onClick={() => handleApprove(app.id, app.name)}
                    loading={actionLoading === app.id}
                  >✅ Aprobar</Button>
                  <Button
                    variant="danger"
                    onClick={() => setRejectModal({ id: app.id, name: app.name })}
                  >❌ Rechazar</Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Modal rechazo */}
      <Modal isOpen={!!rejectModal} onClose={() => setRejectModal(null)} title={`Rechazar: ${rejectModal?.name}`}>
        <p style={{ color: colors.textSecondary, marginBottom: '0.75rem' }}>
          Escribe el motivo del rechazo. Se notificará al locatario.
        </p>
        <textarea
          value={rejectReason}
          onChange={e => setRejectReason(e.target.value)}
          rows={4}
          placeholder="Ej: Los documentos enviados no son legibles..."
          style={s.textarea}
        />
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
          <Button variant="secondary" onClick={() => setRejectModal(null)}>Cancelar</Button>
          <Button variant="danger" onClick={handleReject} loading={!!actionLoading}>Confirmar rechazo</Button>
        </div>
      </Modal>
    </div>
  );
}

const s = {
  page: { display: 'flex', flexDirection: 'column', gap: '1.25rem' },
  title: { fontSize: '1.6rem', fontWeight: 800, color: colors.primary, margin: 0 },
  tabs: { display: 'flex', gap: '0.5rem' },
  tab: { padding: '0.5rem 1.25rem', border: `2px solid ${colors.border}`, borderRadius: '8px', background: '#fff', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem', color: colors.textSecondary, transition: 'all 0.2s' },
  tabActive: { background: '#fff' },
  center: { display: 'flex', justifyContent: 'center', padding: '3rem' },
  empty: { textAlign: 'center', padding: '3rem', color: colors.textSecondary },
  cards: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  appCard: { padding: '1.25rem' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' },
  bizName: { margin: 0, fontSize: '1.1rem', fontWeight: 700, color: colors.primary },
  bizSub: { margin: '0.2rem 0 0', fontSize: '0.85rem', color: colors.textSecondary },
  badgeRow: { display: 'flex', gap: '0.5rem' },
  bizDetails: { display: 'flex', flexWrap: 'wrap', gap: '0.5rem 1.25rem', fontSize: '0.875rem', color: colors.textSecondary, marginBottom: '0.75rem' },
  docs: { marginBottom: '0.75rem' },
  docsTitle: { margin: '0 0 0.4rem', fontSize: '0.8rem', fontWeight: 600, color: colors.textSecondary, textTransform: 'uppercase' },
  docsRow: { display: 'flex', gap: '0.5rem' },
  docLink: { padding: '0.3rem 0.75rem', background: colors.bgPage, borderRadius: '6px', fontSize: '0.85rem', color: colors.primary, fontWeight: 600 },
  rejectNote: { background: '#fee2e2', borderRadius: '6px', padding: '0.5rem 0.75rem', fontSize: '0.875rem', color: colors.error, marginBottom: '0.75rem' },
  actions: { display: 'flex', gap: '0.75rem', marginTop: '0.75rem' },
  textarea: { width: '100%', padding: '0.65rem', border: `1.5px solid ${colors.border}`, borderRadius: '8px', fontSize: '0.9rem', resize: 'vertical', boxSizing: 'border-box' },
};
