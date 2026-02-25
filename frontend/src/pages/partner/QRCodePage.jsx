import { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { getBathroomQR } from '../../api/partner';
import { Card, Button, Spinner } from '../../components/common/index.jsx';
import { colors } from '../../theme/index.js';

export default function QRCodePage() {
  const [qrData, setQrData] = useState(null);
  const [loading, setLoading] = useState(true);
  const printRef = useRef();

  useEffect(() => {
    getBathroomQR()
      .then(setQrData)
      .catch(() => toast.error('No se pudo cargar el QR'))
      .finally(() => setLoading(false));
  }, []);

  const handlePrint = () => window.print();

  if (loading) return <div style={s.center}><Spinner size="lg" /></div>;

  if (!qrData) return (
    <div style={s.center}>
      <div style={{ textAlign: 'center' }}>
        <span style={{ fontSize: '3rem' }}>🚽</span>
        <p style={{ color: colors.textSecondary }}>Primero registra tu baño para generar el QR.</p>
      </div>
    </div>
  );

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div>
          <h1 style={s.title}>Código QR de acceso</h1>
          <p style={s.sub}>Coloca este código en la entrada de tu baño. Los clientes lo escanean para pagar.</p>
        </div>
        <Button variant="secondary" onClick={handlePrint}>🖨️ Imprimir</Button>
      </div>

      <div style={s.qrWrap} ref={printRef} id="qr-print-area">
        <div style={s.qrCard}>
          {/* Logo para impresión */}
          <div style={s.printHeader}>
            <span style={s.logoIcon}>🚽</span>
            <span style={s.logoText}>LOO</span>
          </div>

          {/* QR Image desde base64 */}
          {qrData.qr_image_base64 ? (
            <img
              src={qrData.qr_image_base64}
              alt="QR de acceso"
              style={s.qrImage}
            />
          ) : (
            <div style={s.qrPlaceholder}>QR no disponible</div>
          )}

          <h2 style={s.bathroomName}>{qrData.bathroom_name}</h2>
          <p style={s.businessName}>{qrData.business_name}</p>

          <div style={s.instructions}>
            <p style={s.instrTitle}>¿Cómo usar?</p>
            <ol style={s.instrList}>
              <li>Descarga la app LOO</li>
              <li>Carga saldo a tu billetera</li>
              <li>Escanea este código con la app</li>
              <li>¡Listo! El pago es automático</li>
            </ol>
          </div>
        </div>
      </div>

      <Card title="ℹ️ Información del QR" style={s.infoCard}>
        <div style={s.infoGrid}>
          <div style={s.infoItem}>
            <span style={s.infoLabel}>Baño</span>
            <span style={s.infoValue}>{qrData.bathroom_name}</span>
          </div>
          <div style={s.infoItem}>
            <span style={s.infoLabel}>Negocio</span>
            <span style={s.infoValue}>{qrData.business_name}</span>
          </div>
          <div style={s.infoItem}>
            <span style={s.infoLabel}>Estado</span>
            <span style={{ ...s.infoValue, color: qrData.is_active ? colors.success : colors.error }}>
              {qrData.is_active ? '✅ Activo' : '⛔ Inactivo'}
            </span>
          </div>
        </div>
        <p style={{ color: colors.textSecondary, fontSize: '0.85rem', marginTop: '0.75rem' }}>
          🔒 El código QR es único y seguro. El sistema previene usos duplicados automáticamente.
        </p>
      </Card>

      {/* Estilos de impresión */}
      <style>{`
        @media print {
          body > *:not(#qr-print-area) { display: none !important; }
          #qr-print-area { display: block !important; margin: 0 auto; }
        }
      `}</style>
    </div>
  );
}

const s = {
  page: { display: 'flex', flexDirection: 'column', gap: '1.5rem' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' },
  title: { fontSize: '1.6rem', fontWeight: 800, color: colors.primary, margin: 0 },
  sub: { color: colors.textSecondary, margin: '0.25rem 0 0', fontSize: '0.9rem' },
  center: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px' },
  qrWrap: { display: 'flex', justifyContent: 'center' },
  qrCard: {
    background: '#fff',
    borderRadius: '20px',
    border: `2px solid ${colors.border}`,
    padding: '2.5rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '1rem',
    maxWidth: '380px',
    width: '100%',
    boxShadow: '0 8px 32px rgba(26,26,46,0.12)',
  },
  printHeader: { display: 'flex', alignItems: 'center', gap: '0.4rem' },
  logoIcon: { fontSize: '1.8rem' },
  logoText: { fontSize: '1.5rem', fontWeight: 800, color: colors.primary },
  qrImage: { width: '220px', height: '220px', borderRadius: '8px' },
  qrPlaceholder: { width: '220px', height: '220px', background: colors.bgPage, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: colors.textMuted },
  bathroomName: { margin: 0, fontSize: '1.1rem', fontWeight: 700, color: colors.primary, textAlign: 'center' },
  businessName: { margin: 0, fontSize: '0.9rem', color: colors.textSecondary, textAlign: 'center' },
  instructions: { background: colors.bgPage, borderRadius: '10px', padding: '1rem 1.25rem', width: '100%', boxSizing: 'border-box' },
  instrTitle: { margin: '0 0 0.5rem', fontWeight: 700, fontSize: '0.875rem', color: colors.primary },
  instrList: { margin: 0, paddingLeft: '1.2rem', fontSize: '0.85rem', color: colors.textSecondary, lineHeight: 1.8 },
  infoCard: {},
  infoGrid: { display: 'flex', gap: '2rem', flexWrap: 'wrap' },
  infoItem: { display: 'flex', flexDirection: 'column', gap: '0.2rem' },
  infoLabel: { fontSize: '0.75rem', fontWeight: 600, color: colors.textMuted, textTransform: 'uppercase' },
  infoValue: { fontSize: '0.95rem', fontWeight: 600, color: colors.textPrimary },
};
