import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { getBusiness, createBusiness, updateBusiness, uploadDocument } from '../../api/partner';
import { Card, Button, Badge, Spinner } from '../../components/common/index.jsx';
import { colors } from '../../theme/index.js';

const STATUS_INFO = {
  pending: { label: 'En revisión', color: 'warning', msg: 'Tu solicitud está siendo revisada por nuestro equipo (1-3 días hábiles).' },
  approved: { label: 'Aprobado', color: 'success', msg: 'Tu negocio está aprobado. Ya puedes registrar tu baño.' },
  rejected: { label: 'Rechazado', color: 'error', msg: 'Tu solicitud fue rechazada. Revisa el motivo y corrígelo.' },
};

const EMPTY_FORM = { name: '', description: '', address: '', city: 'Guadalajara', state: 'Jalisco', zip_code: '', phone: '', website: '', latitude: '', longitude: '', google_place_id: '' };

export default function PartnerBusiness() {
  const [business, setBusiness] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [docUploading, setDocUploading] = useState(null);

  const load = () => {
    getBusiness()
      .then(b => { setBusiness(b); setForm(b); })
      .catch(() => {})
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      if (business) { await updateBusiness(business.id, form); toast.success('Negocio actualizado'); }
      else { await createBusiness(form); toast.success('Solicitud enviada. Revisaremos tus datos pronto.'); }
      setEditing(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Error al guardar');
    } finally { setSaving(false); }
  };

  const uploadDoc = async (docType, file) => {
    setDocUploading(docType);
    try {
      const fd = new FormData();
      fd.append('doc_type', docType);
      fd.append('file', file);
      await uploadDocument(business.id, fd);
      toast.success('Documento subido');
      load();
    } catch { toast.error('Error al subir documento'); }
    finally { setDocUploading(null); }
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><Spinner size="lg" /></div>;

  const statusInfo = business ? STATUS_INFO[business.status] : null;

  return (
    <div style={s.page}>
      <div style={s.pageHeader}>
        <h1 style={s.title}>Mi negocio</h1>
        {business && !editing && <Button variant="secondary" onClick={() => setEditing(true)}>✏️ Editar</Button>}
      </div>

      {/* Status banner */}
      {statusInfo && (
        <div style={{ ...s.statusBanner, borderColor: statusInfo.color === 'success' ? '#86efac' : statusInfo.color === 'warning' ? '#fcd34d' : '#fca5a5', background: statusInfo.color === 'success' ? '#f0fdf4' : statusInfo.color === 'warning' ? '#fefce8' : '#fef2f2' }}>
          <Badge variant={statusInfo.color}>{statusInfo.label}</Badge>
          <span style={{ fontSize: '0.875rem', color: colors.textSecondary }}>{statusInfo.msg}</span>
          {business?.rejection_reason && <span style={{ fontSize: '0.875rem', color: colors.error }}>Motivo: {business.rejection_reason}</span>}
        </div>
      )}

      {/* Formulario */}
      {(!business || editing) && (
        <Card title={business ? 'Editar negocio' : 'Registra tu negocio'}>
          <form onSubmit={submit} style={s.form}>
            <div style={s.row}>
              <Field label="Nombre del negocio *" name="name" value={form.name} onChange={handle} required />
              <Field label="Teléfono" name="phone" value={form.phone} onChange={handle} />
            </div>
            <Field label="Descripción" name="description" value={form.description} onChange={handle} textarea />
            <Field label="Dirección completa *" name="address" value={form.address} onChange={handle} required />
            <div style={s.row}>
              <Field label="Ciudad *" name="city" value={form.city} onChange={handle} required />
              <Field label="Estado *" name="state" value={form.state} onChange={handle} required />
              <Field label="CP" name="zip_code" value={form.zip_code} onChange={handle} />
            </div>
            <div style={s.row}>
              <Field label="Latitud" name="latitude" value={form.latitude} onChange={handle} placeholder="20.6736" />
              <Field label="Longitud" name="longitude" value={form.longitude} onChange={handle} placeholder="-103.3442" />
            </div>
            <Field label="Google Place ID" name="google_place_id" value={form.google_place_id} onChange={handle} placeholder="ChIJ..." />
            <Field label="Sitio web" name="website" value={form.website} onChange={handle} placeholder="https://..." />
            <div style={s.btnRow}>
              {editing && <Button type="button" variant="secondary" onClick={() => setEditing(false)}>Cancelar</Button>}
              <Button type="submit" variant="primary" loading={saving}>{business ? 'Guardar cambios' : 'Enviar solicitud'}</Button>
            </div>
          </form>
        </Card>
      )}

      {/* Vista del negocio existente */}
      {business && !editing && (
        <Card title="Información del negocio">
          <div style={s.infoGrid}>
            {[['Nombre', business.name], ['Dirección', business.address], ['Ciudad', business.city], ['Estado', business.state], ['Teléfono', business.phone || '—'], ['Sitio web', business.website || '—'], ['Google Place ID', business.google_place_id || 'No registrado']].map(([k, v]) => (
              <div key={k} style={s.infoItem}>
                <span style={s.infoLabel}>{k}</span>
                <span style={s.infoValue}>{v}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Documentos — solo si ya hay negocio */}
      {business && (
        <Card title="Documentos de verificación">
          <p style={{ color: colors.textSecondary, fontSize: '0.875rem', margin: '0 0 1rem' }}>
            Sube tu INE y comprobante de domicilio para completar la verificación.
          </p>
          <div style={s.docGrid}>
            {[{ key: 'ine', label: '📋 INE / ID oficial' }, { key: 'address_proof', label: '🏠 Comprobante de domicilio' }].map(({ key, label }) => {
              const existing = business.documents?.find(d => d.doc_type === key);
              return (
                <div key={key} style={s.docBox}>
                  <span style={s.docLabel}>{label}</span>
                  {existing ? (
                    <div style={s.docExisting}>
                      <Badge variant="success">✓ Subido</Badge>
                      <a href={existing.file} target="_blank" rel="noreferrer" style={{ fontSize: '0.8rem', color: colors.primary }}>Ver archivo</a>
                    </div>
                  ) : <Badge variant="warning">Pendiente</Badge>}
                  <label style={s.docUpload}>
                    {docUploading === key ? <Spinner size="sm" /> : (existing ? 'Reemplazar' : 'Subir archivo')}
                    <input type="file" accept=".pdf,.jpg,.jpeg,.png" style={{ display: 'none' }}
                      onChange={e => e.target.files[0] && uploadDoc(key, e.target.files[0])} />
                  </label>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}

function Field({ label, name, value, onChange, required, textarea, placeholder }) {
  const style = { width: '100%', padding: '0.65rem 0.9rem', border: '1.5px solid #d0d0e0', borderRadius: '8px', fontSize: '0.9rem', boxSizing: 'border-box', resize: textarea ? 'vertical' : undefined };
  return (
    <div style={{ flex: 1, minWidth: '160px' }}>
      <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#444', display: 'block', marginBottom: '0.3rem' }}>{label}</label>
      {textarea ? <textarea name={name} value={value} onChange={onChange} rows={3} style={style} placeholder={placeholder} /> : <input name={name} value={value} onChange={onChange} required={required} style={style} placeholder={placeholder} />}
    </div>
  );
}

const s = {
  page: { display: 'flex', flexDirection: 'column', gap: '1.25rem' },
  pageHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: '1.6rem', fontWeight: 800, color: colors.primary, margin: 0 },
  statusBanner: { display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', padding: '0.75rem 1rem', borderRadius: '10px', border: '1px solid' },
  form: { display: 'flex', flexDirection: 'column', gap: '0.875rem' },
  row: { display: 'flex', gap: '0.75rem', flexWrap: 'wrap' },
  btnRow: { display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' },
  infoGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' },
  infoItem: { display: 'flex', flexDirection: 'column', gap: '0.2rem' },
  infoLabel: { fontSize: '0.75rem', fontWeight: 600, color: colors.textMuted, textTransform: 'uppercase' },
  infoValue: { fontSize: '0.9rem', color: colors.textPrimary },
  docGrid: { display: 'flex', gap: '1rem', flexWrap: 'wrap' },
  docBox: { flex: 1, minWidth: '200px', border: `1px solid ${colors.border}`, borderRadius: '10px', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' },
  docLabel: { fontWeight: 600, fontSize: '0.875rem', color: colors.textPrimary },
  docExisting: { display: 'flex', alignItems: 'center', gap: '0.5rem' },
  docUpload: { display: 'inline-block', cursor: 'pointer', padding: '0.4rem 0.75rem', background: colors.bgPage, border: `1px solid ${colors.border}`, borderRadius: '6px', fontSize: '0.8rem', fontWeight: 600, textAlign: 'center' },
};
