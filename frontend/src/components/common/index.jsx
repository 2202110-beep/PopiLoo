import React, { useState, useEffect, useRef } from 'react';
import { colors, radius, shadow } from '../../theme/index.js';

// ─── Button ────────────────────────────────────────────────────────────────
export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  onClick,
  type = 'button',
  style: extraStyle = {},
  fullWidth = false,
}) {
  const [hovered, setHovered] = useState(false);

  const sizeStyles = {
    sm: { padding: '6px 14px', fontSize: '13px', height: '32px' },
    md: { padding: '10px 20px', fontSize: '14px', height: '40px' },
    lg: { padding: '12px 28px', fontSize: '16px', height: '48px' },
  };

  const variantStyles = {
    primary: {
      background: hovered ? colors.primaryHover : colors.primary,
      color: colors.white,
      border: 'none',
    },
    secondary: {
      background: hovered ? '#f1f5f9' : colors.white,
      color: colors.primary,
      border: `1.5px solid ${colors.border}`,
    },
    danger: {
      background: hovered ? '#991b1b' : colors.accent,
      color: colors.white,
      border: 'none',
    },
    ghost: {
      background: hovered ? '#f1f5f9' : 'transparent',
      color: colors.primary,
      border: 'none',
    },
  };

  const baseStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    borderRadius: radius.md,
    fontWeight: 600,
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    opacity: disabled || loading ? 0.6 : 1,
    transition: 'all 0.18s ease',
    outline: 'none',
    whiteSpace: 'nowrap',
    width: fullWidth ? '100%' : undefined,
    ...sizeStyles[size],
    ...variantStyles[variant],
    ...extraStyle,
  };

  return (
    <button
      type={type}
      style={baseStyle}
      onClick={!disabled && !loading ? onClick : undefined}
      disabled={disabled || loading}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {loading ? (
        <>
          <Spinner size="sm" color={variant === 'primary' || variant === 'danger' ? colors.white : colors.primary} />
          Cargando...
        </>
      ) : children}
    </button>
  );
}

// ─── Input ─────────────────────────────────────────────────────────────────
export function Input({
  label,
  error,
  helper,
  iconLeft,
  id,
  type = 'text',
  value,
  onChange,
  placeholder,
  disabled = false,
  required = false,
  style: extraStyle = {},
  ...props
}) {
  const [focused, setFocused] = useState(false);
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

  const containerStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    width: '100%',
    ...extraStyle,
  };

  const labelStyle = {
    fontSize: '13px',
    fontWeight: 600,
    color: colors.textPrimary,
  };

  const inputWrapStyle = {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  };

  const inputStyle = {
    width: '100%',
    padding: iconLeft ? '10px 14px 10px 40px' : '10px 14px',
    fontSize: '14px',
    border: `1.5px solid ${error ? colors.error : focused ? colors.primary : colors.border}`,
    borderRadius: radius.md,
    outline: 'none',
    background: disabled ? '#f8fafc' : colors.white,
    color: colors.textPrimary,
    transition: 'border-color 0.15s ease',
    boxSizing: 'border-box',
  };

  const iconStyle = {
    position: 'absolute',
    left: '12px',
    color: colors.textMuted,
    display: 'flex',
    alignItems: 'center',
    pointerEvents: 'none',
    fontSize: '16px',
  };

  return (
    <div style={containerStyle}>
      {label && (
        <label htmlFor={inputId} style={labelStyle}>
          {label}{required && <span style={{ color: colors.error }}> *</span>}
        </label>
      )}
      <div style={inputWrapStyle}>
        {iconLeft && <span style={iconStyle}>{iconLeft}</span>}
        <input
          id={inputId}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          style={inputStyle}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          {...props}
        />
      </div>
      {error && <span style={{ fontSize: '12px', color: colors.error }}>{error}</span>}
      {helper && !error && <span style={{ fontSize: '12px', color: colors.textMuted }}>{helper}</span>}
    </div>
  );
}

// ─── Card ───────────────────────────────────────────────────────────────────
export function Card({
  title,
  subtitle,
  actions,
  children,
  padding = '24px',
  style: extraStyle = {},
  noBorder = false,
}) {
  const cardStyle = {
    background: colors.bgCard,
    borderRadius: radius.lg,
    boxShadow: shadow.md,
    border: noBorder ? 'none' : `1px solid ${colors.border}`,
    overflow: 'hidden',
    ...extraStyle,
  };

  const headerStyle = {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    padding: title ? `20px ${padding} 0 ${padding}` : undefined,
    marginBottom: title ? '16px' : undefined,
  };

  const bodyStyle = {
    padding,
    paddingTop: title ? '0' : padding,
  };

  return (
    <div style={cardStyle}>
      {(title || actions) && (
        <div style={headerStyle}>
          <div>
            {title && (
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: colors.textPrimary }}>
                {title}
              </h3>
            )}
            {subtitle && (
              <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: colors.textSecondary }}>
                {subtitle}
              </p>
            )}
          </div>
          {actions && <div style={{ flexShrink: 0 }}>{actions}</div>}
        </div>
      )}
      <div style={bodyStyle}>{children}</div>
    </div>
  );
}

// ─── Badge ──────────────────────────────────────────────────────────────────
export function Badge({ variant = 'default', text, style: extraStyle = {} }) {
  const variantMap = {
    success: { bg: '#dcfce7', color: '#15803d' },
    warning: { bg: '#fef3c7', color: '#d97706' },
    error: { bg: '#fee2e2', color: '#b91c1c' },
    info: { bg: '#dbeafe', color: '#1d4ed8' },
    default: { bg: '#f1f5f9', color: colors.textSecondary },
  };

  const { bg, color } = variantMap[variant] || variantMap.default;

  const badgeStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '3px 10px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: 600,
    background: bg,
    color,
    whiteSpace: 'nowrap',
    ...extraStyle,
  };

  return <span style={badgeStyle}>{text}</span>;
}

// ─── Modal ──────────────────────────────────────────────────────────────────
export function Modal({ isOpen, onClose, title, children, width = '480px' }) {
  const overlayRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const overlayStyle = {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.5)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: '16px',
  };

  const dialogStyle = {
    background: colors.white,
    borderRadius: radius.lg,
    boxShadow: shadow.lg,
    width: '100%',
    maxWidth: width,
    maxHeight: '90vh',
    overflow: 'auto',
    position: 'relative',
  };

  const headerStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '20px 24px',
    borderBottom: `1px solid ${colors.border}`,
  };

  const closeBtnStyle = {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '20px',
    color: colors.textMuted,
    padding: '4px',
    borderRadius: radius.sm,
    lineHeight: 1,
  };

  return (
    <div style={overlayStyle} ref={overlayRef} onClick={(e) => e.target === overlayRef.current && onClose()}>
      <div style={dialogStyle}>
        <div style={headerStyle}>
          <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: colors.textPrimary }}>
            {title}
          </h3>
          <button style={closeBtnStyle} onClick={onClose} aria-label="Cerrar">
            ✕
          </button>
        </div>
        <div style={{ padding: '24px' }}>{children}</div>
      </div>
    </div>
  );
}

// ─── Spinner ─────────────────────────────────────────────────────────────────
export function Spinner({ size = 'md', color = colors.primary, style: extraStyle = {} }) {
  const sizePx = { sm: 16, md: 24, lg: 40 }[size];

  const spinnerStyle = {
    width: sizePx,
    height: sizePx,
    border: `2.5px solid ${color}30`,
    borderTopColor: color,
    borderRadius: '50%',
    animation: 'loo-spin 0.7s linear infinite',
    flexShrink: 0,
    ...extraStyle,
  };

  return (
    <>
      <style>{`@keyframes loo-spin { to { transform: rotate(360deg); } }`}</style>
      <div style={spinnerStyle} />
    </>
  );
}

// ─── StatCard ────────────────────────────────────────────────────────────────
export function StatCard({ icon, title, value, change, trend, loading = false }) {
  const cardStyle = {
    background: colors.bgCard,
    borderRadius: radius.lg,
    boxShadow: shadow.md,
    border: `1px solid ${colors.border}`,
    padding: '20px 24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  };

  const iconContainerStyle = {
    width: '44px',
    height: '44px',
    borderRadius: radius.md,
    background: `${colors.primary}12`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '22px',
  };

  const trendColor = trend === 'up' ? colors.success : trend === 'down' ? colors.error : colors.textMuted;

  if (loading) {
    return (
      <div style={cardStyle}>
        <div style={{ ...iconContainerStyle, background: '#f1f5f9' }} />
        <div style={{ height: '14px', background: '#f1f5f9', borderRadius: '4px', width: '60%' }} />
        <div style={{ height: '28px', background: '#f1f5f9', borderRadius: '4px', width: '40%' }} />
      </div>
    );
  }

  return (
    <div style={cardStyle}>
      <div style={iconContainerStyle}>{icon}</div>
      <div>
        <p style={{ margin: 0, fontSize: '13px', fontWeight: 500, color: colors.textSecondary }}>
          {title}
        </p>
        <p style={{ margin: '4px 0 0 0', fontSize: '26px', fontWeight: 700, color: colors.textPrimary }}>
          {value}
        </p>
      </div>
      {change !== undefined && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <span style={{ fontSize: '12px', color: trendColor, fontWeight: 600 }}>
            {trend === 'up' ? '▲' : trend === 'down' ? '▼' : '—'} {Math.abs(change)}%
          </span>
          <span style={{ fontSize: '12px', color: colors.textMuted }}>vs mes anterior</span>
        </div>
      )}
    </div>
  );
}

// ─── Avatar ───────────────────────────────────────────────────────────────────
export function Avatar({ src, name, size = 40 }) {
  const initials = name
    ? name
        .split(' ')
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
        .toUpperCase()
    : '?';

  const avatarStyle = {
    width: size,
    height: size,
    borderRadius: '50%',
    background: colors.primary,
    color: colors.white,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: size * 0.38,
    fontWeight: 700,
    flexShrink: 0,
    overflow: 'hidden',
  };

  return (
    <div style={avatarStyle}>
      {src ? (
        <img src={src} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      ) : (
        initials
      )}
    </div>
  );
}

// ─── Table ────────────────────────────────────────────────────────────────────
export function Table({ columns = [], data = [], loading = false, emptyText = 'Sin datos' }) {
  const tableStyle = {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '14px',
  };

  const thStyle = {
    padding: '12px 16px',
    textAlign: 'left',
    fontSize: '12px',
    fontWeight: 700,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    background: '#f8fafc',
    borderBottom: `2px solid ${colors.border}`,
  };

  const tdStyle = (idx) => ({
    padding: '14px 16px',
    borderBottom: `1px solid ${colors.border}`,
    color: colors.textPrimary,
    background: idx % 2 === 0 ? colors.white : '#fafbfc',
  });

  if (loading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={tableStyle}>
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key} style={thStyle}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                style={{ padding: '40px', textAlign: 'center', color: colors.textMuted }}
              >
                {emptyText}
              </td>
            </tr>
          ) : (
            data.map((row, rowIdx) => (
              <tr key={row.id || rowIdx}>
                {columns.map((col) => (
                  <td key={col.key} style={tdStyle(rowIdx)}>
                    {col.render ? col.render(row[col.key], row) : row[col.key] ?? '—'}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

// ─── Skeleton ────────────────────────────────────────────────────────────────
export function Skeleton({ width = '100%', height = '16px', borderRadius = '4px', style: extraStyle = {} }) {
  const style = {
    width,
    height,
    borderRadius,
    background: 'linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%)',
    backgroundSize: '200% 100%',
    animation: 'loo-shimmer 1.4s ease infinite',
    ...extraStyle,
  };
  return (
    <>
      <style>{`@keyframes loo-shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }`}</style>
      <div style={style} />
    </>
  );
}
