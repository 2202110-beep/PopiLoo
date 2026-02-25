import { colors } from '../../theme/index.js';

export default function Reports() {
  return (
    <div style={s.page}>
      <h1 style={s.title}>Reportes</h1>
      <div style={s.placeholder}>
        <span style={{ fontSize: '3rem' }}>📊</span>
        <h2>Reportes descargables</h2>
        <p>Próximamente: exportar CSV/Excel de usuarios, ingresos, baños y transacciones.</p>
      </div>
    </div>
  );
}

const s = {
  page: { display: 'flex', flexDirection: 'column', gap: '1.25rem' },
  title: { fontSize: '1.6rem', fontWeight: 800, color: colors.primary, margin: 0 },
  placeholder: { textAlign: 'center', padding: '4rem', color: colors.textSecondary, background: '#fff', borderRadius: '16px', border: `1px solid ${colors.border}` },
};
