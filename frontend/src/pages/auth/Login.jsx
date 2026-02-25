import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext.jsx';
import { Input, Button } from '../../components/common/index.jsx';
import { colors, radius, shadow } from '../../theme/index.js';

export default function Login() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const pendingNav = useRef(null);

  // Navigate once user state has settled after login
  useEffect(() => {
    if (user && pendingNav.current) {
      navigate(pendingNav.current, { replace: true });
      pendingNav.current = null;
    }
  }, [user, navigate]);

  // If already authenticated, redirect immediately
  useEffect(() => {
    if (user) {
      if (user.role === 'admin') navigate('/admin/dashboard', { replace: true });
      else if (user.role === 'partner') navigate('/partner/dashboard', { replace: true });
      else navigate('/customer/home', { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!form.email) errs.email = 'El correo es requerido';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Correo inválido';
    if (!form.password) errs.password = 'La contraseña es requerida';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setLoading(true);
    try {
      const payload = await login(form.email, form.password);
      const role = payload?.role;
      toast.success('¡Bienvenido de vuelta!');
      if (role === 'admin') pendingNav.current = '/admin/dashboard';
      else if (role === 'partner') pendingNav.current = '/partner/dashboard';
      else pendingNav.current = '/customer/home';
    } catch (err) {
      const msg =
        err?.response?.data?.detail ||
        err?.response?.data?.non_field_errors?.[0] ||
        'Credenciales incorrectas. Intenta de nuevo.';
      toast.error(msg);
      setErrors({ general: msg });
    } finally {
      setLoading(false);
    }
  };

  const pageStyle = {
    minHeight: '100vh',
    background: `linear-gradient(135deg, ${colors.primary} 0%, #0f3460 50%, #16213e 100%)`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
    fontFamily: "'Inter', -apple-system, sans-serif",
  };

  const cardStyle = {
    background: colors.white,
    borderRadius: radius.xl,
    boxShadow: shadow.lg,
    padding: '40px 36px',
    width: '100%',
    maxWidth: '420px',
  };

  const logoStyle = {
    textAlign: 'center',
    marginBottom: '32px',
  };

  const emojiStyle = {
    fontSize: '52px',
    display: 'block',
    marginBottom: '8px',
  };

  const titleStyle = {
    fontSize: '28px',
    fontWeight: 800,
    color: colors.primary,
    margin: '0 0 4px 0',
    letterSpacing: '-0.5px',
  };

  const subtitleStyle = {
    fontSize: '14px',
    color: colors.textSecondary,
    margin: 0,
  };

  const formStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '18px',
  };

  const dividerStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    margin: '4px 0',
  };

  const dividerLineStyle = {
    flex: 1,
    height: '1px',
    background: colors.border,
  };

  const footerStyle = {
    textAlign: 'center',
    marginTop: '24px',
    fontSize: '14px',
    color: colors.textSecondary,
  };

  const linkStyle = {
    color: colors.primary,
    fontWeight: 600,
    textDecoration: 'none',
  };

  return (
    <div style={pageStyle}>
      <div style={cardStyle}>
        <div style={logoStyle}>
          <span style={emojiStyle}>🚽</span>
          <h1 style={titleStyle}>LOO</h1>
          <p style={subtitleStyle}>Inicia sesión en tu cuenta</p>
        </div>

        <form onSubmit={handleSubmit} style={formStyle}>
          {errors.general && (
            <div style={{
              padding: '12px 16px',
              background: '#fee2e2',
              border: `1px solid #fca5a5`,
              borderRadius: radius.md,
              fontSize: '13px',
              color: colors.error,
            }}>
              {errors.general}
            </div>
          )}

          <Input
            label="Correo electrónico"
            type="email"
            value={form.email}
            onChange={handleChange('email')}
            placeholder="tu@email.com"
            error={errors.email}
            iconLeft="✉️"
            required
            autoComplete="email"
          />

          <Input
            label="Contraseña"
            type="password"
            value={form.password}
            onChange={handleChange('password')}
            placeholder="••••••••"
            error={errors.password}
            iconLeft="🔒"
            required
            autoComplete="current-password"
          />

          <div style={{ textAlign: 'right', marginTop: '-6px' }}>
            <Link to="/forgot-password" style={{ ...linkStyle, fontSize: '13px' }}>
              ¿Olvidaste tu contraseña?
            </Link>
          </div>

          <Button type="submit" variant="primary" loading={loading} fullWidth size="lg">
            Iniciar sesión
          </Button>
        </form>

        <div style={dividerStyle}>
          <div style={dividerLineStyle} />
          <span style={{ fontSize: '13px', color: colors.textMuted }}>o</span>
          <div style={dividerLineStyle} />
        </div>

        <div style={footerStyle}>
          ¿No tienes cuenta?{' '}
          <Link to="/register" style={linkStyle}>
            Regístrate gratis
          </Link>
        </div>
        <div style={{ ...footerStyle, marginTop: '8px' }}>
          ¿Eres locatario?{' '}
          <Link to="/register/partner" style={{ ...linkStyle, color: colors.accent }}>
            Registra tu negocio
          </Link>
        </div>
      </div>
    </div>
  );
}
