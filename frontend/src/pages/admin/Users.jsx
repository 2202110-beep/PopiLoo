import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { getUsers, suspendUser, unsuspendUser } from '../../api/admin';
import { Badge, Button, Spinner, Modal } from '../../components/common/index.jsx';
import { colors } from '../../theme/index.js';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [confirmModal, setConfirmModal] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);

  const load = () => {
    setLoading(true);
    getUsers({ search, role: roleFilter })
      .then(setUsers)
      .catch(() => toast.error('Error cargando usuarios'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [search, roleFilter]);

  const handleToggle = async (user) => {
    setActionLoading(user.id);
    try {
      if (user.is_suspended) {
        await unsuspendUser(user.id);
        toast.success(`${user.full_name} reactivado`);
      } else {
        await suspendUser(user.id);
        toast.success(`${user.full_name} suspendido`);
      }
      load();
    } catch { toast.error('Error al cambiar estado'); }
    finally { setActionLoading(null); setConfirmModal(null); }
  };

  const roleBadge = (role) => {
    const map = { customer: 'info', partner: 'warning', admin: 'success' };
    const labels = { customer: 'Cliente', partner: 'Locatario', admin: 'Admin' };
    return <Badge variant={map[role]}>{labels[role] || role}</Badge>;
  };

  return (
    <div style={s.page}>
      <h1 style={s.title}>Usuarios</h1>

      {/* Filtros */}
      <div style={s.filters}>
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="🔍 Buscar por nombre o correo..."
          style={s.searchInput}
        />
        <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)} style={s.select}>
          <option value="">Todos los roles</option>
          <option value="customer">Clientes</option>
          <option value="partner">Locatarios</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      {loading ? (
        <div style={s.center}><Spinner /></div>
      ) : (
        <div style={s.tableWrap}>
          <table style={s.table}>
            <thead>
              <tr style={s.thead}>
                <th style={s.th}>Usuario</th>
                <th style={s.th}>Correo</th>
                <th style={s.th}>Rol</th>
                <th style={s.th}>Estado</th>
                <th style={s.th}>Registro</th>
                <th style={s.th}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u, i) => (
                <tr key={u.id} style={i % 2 === 0 ? s.trEven : s.trOdd}>
                  <td style={s.td}>
                    <div style={s.userCell}>
                      <div style={{ ...s.avatar, background: u.is_suspended ? '#ccc' : colors.primary }}>
                        {u.full_name?.[0]?.toUpperCase() || '?'}
                      </div>
                      <span style={{ fontWeight: 600 }}>{u.full_name}</span>
                    </div>
                  </td>
                  <td style={s.td}>{u.email}</td>
                  <td style={s.td}>{roleBadge(u.role)}</td>
                  <td style={s.td}>
                    <Badge variant={u.is_suspended ? 'error' : 'success'}>
                      {u.is_suspended ? '⛔ Suspendido' : '✅ Activo'}
                    </Badge>
                  </td>
                  <td style={s.td}>{new Date(u.date_joined).toLocaleDateString('es-MX')}</td>
                  <td style={s.td}>
                    {u.role !== 'admin' && (
                      <Button
                        variant={u.is_suspended ? 'primary' : 'danger'}
                        size="sm"
                        onClick={() => setConfirmModal(u)}
                        loading={actionLoading === u.id}
                      >
                        {u.is_suspended ? 'Reactivar' : 'Suspender'}
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {users.length === 0 && (
            <div style={s.empty}>No se encontraron usuarios.</div>
          )}
        </div>
      )}

      <Modal
        isOpen={!!confirmModal}
        onClose={() => setConfirmModal(null)}
        title={confirmModal?.is_suspended ? 'Reactivar usuario' : 'Suspender usuario'}
      >
        <p style={{ color: colors.textSecondary }}>
          ¿Estás seguro de que deseas {confirmModal?.is_suspended ? 'reactivar' : 'suspender'} a{' '}
          <strong>{confirmModal?.full_name}</strong>?
          {!confirmModal?.is_suspended && ' No podrá iniciar sesión mientras esté suspendido.'}
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
          <Button variant="secondary" onClick={() => setConfirmModal(null)}>Cancelar</Button>
          <Button
            variant={confirmModal?.is_suspended ? 'primary' : 'danger'}
            onClick={() => handleToggle(confirmModal)}
            loading={!!actionLoading}
          >
            {confirmModal?.is_suspended ? 'Reactivar' : 'Suspender'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}

const s = {
  page: { display: 'flex', flexDirection: 'column', gap: '1.25rem' },
  title: { fontSize: '1.6rem', fontWeight: 800, color: colors.primary, margin: 0 },
  filters: { display: 'flex', gap: '0.75rem', flexWrap: 'wrap' },
  searchInput: { flex: 1, minWidth: '200px', padding: '0.6rem 1rem', border: `1.5px solid ${colors.border}`, borderRadius: '8px', fontSize: '0.9rem' },
  select: { padding: '0.6rem 1rem', border: `1.5px solid ${colors.border}`, borderRadius: '8px', fontSize: '0.9rem', background: '#fff', cursor: 'pointer' },
  center: { display: 'flex', justifyContent: 'center', padding: '3rem' },
  tableWrap: { background: '#fff', borderRadius: '12px', border: `1px solid ${colors.border}`, overflow: 'hidden' },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' },
  thead: { background: colors.bgPage },
  th: { textAlign: 'left', padding: '0.75rem 1rem', fontWeight: 600, color: colors.textSecondary, whiteSpace: 'nowrap' },
  td: { padding: '0.65rem 1rem', color: colors.textPrimary, verticalAlign: 'middle' },
  trEven: { background: '#fff' },
  trOdd: { background: '#fafbfc' },
  userCell: { display: 'flex', alignItems: 'center', gap: '0.6rem' },
  avatar: { width: '32px', height: '32px', borderRadius: '50%', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.875rem', flexShrink: 0 },
  empty: { textAlign: 'center', padding: '2rem', color: colors.textSecondary },
};
