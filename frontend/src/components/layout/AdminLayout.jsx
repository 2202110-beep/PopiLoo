import React, { useState } from 'react';
import { NavLink, useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { Avatar } from '../common/index.jsx';
import { colors, radius, shadow } from '../../theme/index.js';

const NAV_ITEMS = [
  { icon: '📊', label: 'Dashboard', path: '/admin/dashboard' },
  { icon: '📋', label: 'Solicitudes', path: '/admin/applications' },
  { icon: '👥', label: 'Usuarios', path: '/admin/users' },
  { icon: '🚽', label: 'Baños', path: '/admin/bathrooms' },
  { icon: '💳', label: 'Transacciones', path: '/admin/transactions' },
  { icon: '📈', label: 'Reportes', path: '/admin/reports' },
];

const SIDEBAR_WIDTH = 240;

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const sidebarStyle = {
    width: SIDEBAR_WIDTH,
    minHeight: '100vh',
    background: colors.primary,
    display: 'flex',
    flexDirection: 'column',
    position: 'fixed',
    top: 0,
    left: 0,
    bottom: 0,
    zIndex: 200,
    transition: 'transform 0.25s ease',
  };

  const logoAreaStyle = {
    padding: '24px 20px 20px',
    borderBottom: `1px solid rgba(255,255,255,0.1)`,
  };

  const logoStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    textDecoration: 'none',
  };

  const logoTextStyle = {
    fontSize: '22px',
    fontWeight: 800,
    color: colors.white,
    letterSpacing: '-0.5px',
  };

  const adminBadgeStyle = {
    fontSize: '10px',
    fontWeight: 700,
    background: colors.accent,
    color: colors.white,
    padding: '2px 8px',
    borderRadius: '20px',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
  };

  const navStyle = {
    flex: 1,
    padding: '16px 12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  };

  const getNavItemStyle = (isActive) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '10px 12px',
    borderRadius: radius.md,
    textDecoration: 'none',
    fontSize: '14px',
    fontWeight: isActive ? 600 : 400,
    color: isActive ? colors.white : 'rgba(255,255,255,0.65)',
    background: isActive ? 'rgba(255,255,255,0.12)' : 'transparent',
    transition: 'all 0.15s ease',
  });

  const sidebarFooterStyle = {
    padding: '16px 12px',
    borderTop: `1px solid rgba(255,255,255,0.1)`,
  };

  const userInfoStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '8px',
    borderRadius: radius.md,
    marginBottom: '8px',
  };

  const logoutBtnStyle = {
    width: '100%',
    padding: '8px 12px',
    background: 'rgba(230,57,70,0.15)',
    border: `1px solid rgba(230,57,70,0.3)`,
    borderRadius: radius.md,
    color: '#fca5a5',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    transition: 'all 0.15s ease',
  };

  const mainStyle = {
    marginLeft: SIDEBAR_WIDTH,
    minHeight: '100vh',
    background: colors.bgPage,
    display: 'flex',
    flexDirection: 'column',
  };

  const headerStyle = {
    background: colors.white,
    borderBottom: `1px solid ${colors.border}`,
    padding: '0 24px',
    height: '60px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    boxShadow: shadow.sm,
    position: 'sticky',
    top: 0,
    zIndex: 100,
  };

  const pageContentStyle = {
    flex: 1,
    padding: '28px 24px',
  };

  const hamburgerStyle = {
    display: 'none',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '22px',
    color: colors.primary,
    padding: '4px',
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 199,
            display: 'none',
          }}
        />
      )}

      {/* Sidebar */}
      <aside style={sidebarStyle}>
        <div style={logoAreaStyle}>
          <div style={logoStyle}>
            <span style={{ fontSize: '28px' }}>🚽</span>
            <div>
              <div style={logoTextStyle}>LOO</div>
              <span style={adminBadgeStyle}>Admin</span>
            </div>
          </div>
        </div>

        <nav style={navStyle}>
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              style={({ isActive }) => getNavItemStyle(isActive)}
            >
              <span style={{ fontSize: '18px', width: '22px', textAlign: 'center' }}>
                {item.icon}
              </span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div style={sidebarFooterStyle}>
          <div style={userInfoStyle}>
            <Avatar name={user?.name || user?.email} size={36} />
            <div style={{ overflow: 'hidden' }}>
              <p style={{ margin: 0, fontSize: '13px', fontWeight: 600, color: colors.white, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.name || user?.email || 'Admin'}
              </p>
              <p style={{ margin: 0, fontSize: '11px', color: 'rgba(255,255,255,0.5)' }}>
                Administrador
              </p>
            </div>
          </div>
          <button style={logoutBtnStyle} onClick={handleLogout}>
            <span>🚪</span> Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div style={mainStyle}>
        <header style={headerStyle}>
          <button style={hamburgerStyle} onClick={() => setSidebarOpen(!sidebarOpen)}>
            ☰
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '13px', color: colors.textSecondary }}>Panel de Administración</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Avatar name={user?.name || user?.email} size={34} />
            <div>
              <p style={{ margin: 0, fontSize: '13px', fontWeight: 600, color: colors.textPrimary }}>
                {user?.name || user?.email}
              </p>
              <p style={{ margin: 0, fontSize: '11px', color: colors.textMuted }}>
                Administrador
              </p>
            </div>
          </div>
        </header>

        <main style={pageContentStyle}>
          <Outlet />
        </main>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .loo-sidebar { transform: translateX(${sidebarOpen ? '0' : '-100%'}); }
          .loo-main { margin-left: 0 !important; }
          .loo-hamburger { display: flex !important; }
          .loo-overlay { display: block !important; }
        }
      `}</style>
    </div>
  );
}
