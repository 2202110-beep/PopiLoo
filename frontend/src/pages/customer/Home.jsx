import React from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { colors, radius, shadow } from '../../theme/index.js';

export default function CustomerHome() {
  const { user, logout } = useAuth();

  return (
    <div style={{
      minHeight: '100vh',
      background: `linear-gradient(135deg, ${colors.primary} 0%, #0f3460 50%, #16213e 100%)`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      fontFamily: "'Inter', -apple-system, sans-serif",
    }}>
      <div style={{
        background: colors.white,
        borderRadius: radius.xl,
        boxShadow: shadow.lg,
        padding: '40px 36px',
        width: '100%',
        maxWidth: '440px',
        textAlign: 'center',
      }}>
        <span style={{ fontSize: '64px', display: 'block', marginBottom: '12px' }}>🚽</span>
        <h1 style={{ fontSize: '28px', fontWeight: 800, color: colors.primary, margin: '0 0 8px 0' }}>
          LOO
        </h1>
        <p style={{ fontSize: '15px', color: colors.textSecondary, margin: '0 0 32px 0' }}>
          Hola, <strong>{user?.name || user?.email}</strong> 👋
        </p>

        <div style={{
          background: colors.bgPage,
          borderRadius: radius.lg,
          padding: '24px',
          marginBottom: '28px',
        }}>
          <span style={{ fontSize: '40px', display: 'block', marginBottom: '12px' }}>📱</span>
          <h2 style={{ fontSize: '17px', fontWeight: 700, color: colors.primary, margin: '0 0 8px 0' }}>
            Usa la app móvil
          </h2>
          <p style={{ fontSize: '14px', color: colors.textSecondary, margin: 0, lineHeight: 1.6 }}>
            Para encontrar baños cercanos, pagar y ver tu historial, descarga la aplicación LOO en tu teléfono.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', marginBottom: '24px' }}>
          <div style={{
            background: '#000',
            color: '#fff',
            borderRadius: radius.md,
            padding: '10px 18px',
            fontSize: '13px',
            fontWeight: 600,
            cursor: 'default',
          }}>
            🍎 App Store
          </div>
          <div style={{
            background: '#3ddc84',
            color: '#000',
            borderRadius: radius.md,
            padding: '10px 18px',
            fontSize: '13px',
            fontWeight: 600,
            cursor: 'default',
          }}>
            🤖 Google Play
          </div>
        </div>

        <button
          onClick={logout}
          style={{
            background: 'transparent',
            border: `1.5px solid ${colors.border}`,
            borderRadius: radius.md,
            padding: '10px 24px',
            fontSize: '14px',
            color: colors.textSecondary,
            cursor: 'pointer',
            width: '100%',
          }}
        >
          Cerrar sesión
        </button>
      </div>
    </div>
  );
}
