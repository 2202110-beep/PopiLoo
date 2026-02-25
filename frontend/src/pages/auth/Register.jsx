import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { register, registerPartner } from '../../api/auth.js';
import { Input, Button } from '../../components/common/index.jsx';
import { colors, radius, shadow } from '../../theme/index.js';

export default function Register({ defaultTab = 'usuario' }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const [userForm, setUserForm] = useState({
    nombre: '', email: '', telefono: '', password: '', confirmar: '',
  });

  const [partnerForm, setPartnerForm] = useState({
    nombre: '', email: '', telefono: '', nombre_negocio: '', password: '', confirmar: '',
  });

  const handleUserChange = (field) => (e) => {
    setUserForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handlePartnerChange = (field) => (e) => {
    setPartnerForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validateUser = () => {
    const errs = {};
    if (!userForm.nombre.trim()) errs.nombre = 'El nombre es requerido';
    if (!userForm.email.trim()) errs.email = 'El correo es requerido';
    else if (!/\S+@\S+\.\S+/.test(userForm.email)) errs.email = 'Correo inválido';
    if (!userForm.telefono.trim()) errs.telefono = 'El teléfono es requerido';
    if (!userForm.password) errs.password = 'La contraseña es requerida';
    else if (userForm.password.length < 8) errs.password = 'Mínimo 8 caracteres';
    if (userForm.password !== userForm.confirmar) errs.confirmar = 'Las contraseñas no coinciden';
    return errs;
  };

  const validatePartner = () => {
    const errs = {};
    if (!partnerForm.nombre.trim()) errs.nombre = 'El nombre es requerido';
    if (!partnerForm.email.trim()) errs.email = 'El correo es requerido';
    else if (!/\S+@\S+\.\S+/.test(partnerForm.email)) errs.email = 'Correo inválido';
    if (!partnerForm.telefono.trim()) errs.telefono = 'El teléfono es requerido';
    if (!partnerForm.nombre_negocio.trim()) errs.nombre_negocio = 'El nombre del negocio es requerido';
    if (!partnerForm.password) errs.password = 'La contraseña es requerida';
    else if (partnerForm.password.length < 8) errs.password = 'Mínimo 8 caracteres';
    if (partnerForm.password !== partnerForm.confirmar) errs.confirmar = 'Las contraseñas no coinciden';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = activeTab === 'usuario' ? validateUser() : validatePartner();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setLoading(true);
    try {
      const splitName = (nombre) => {
        const parts = nombre.trim().split(' ');
        return { first_name: parts[0], last_name: parts.slice(1).join(' ') || parts[0] };
      };
      if (activeTab === 'usuario') {
        await register({
          ...splitName(userForm.nombre),
          email: userForm.email,
          phone: userForm.telefono,
          password: userForm.password,
          confirm_password: userForm.confirmar,
        });
      } else {
        await registerPartner({
          ...splitName(partnerForm.nombre),
          email: partnerForm.email,
          phone: partnerForm.telefono,
          password: partnerForm.password,
          confirm_password: partnerForm.confirmar,
        });
      }
      toast.success('¡Cuenta creada exitosamente! Inicia sesión.');
      navigate('/login');
    } catch (err) {
      const data = err?.response?.data;
      if (data && typeof data === 'object') {
        const fieldErrors = {};
        Object.keys(data).forEach((key) => {
          const val = data[key];
          fieldErrors[key] = Array.isArray(val) ? val[0] : val;
        });
        setErrors(fieldErrors);
        toast.error('Por favor corrige los errores del formulario.');
      } else {
        toast.error('No se pudo crear la cuenta. Intenta de nuevo.');
      }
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
    padding: '36px',
    width: '100%',
    maxWidth: '480px',
  };

  const logoStyle = {
    textAlign: 'center',
    marginBottom: '28px',
  };

  const tabsStyle = {
    display: 'flex',
    background: '#f1f5f9',
    borderRadius: radius.md,
    padding: '4px',
    marginBottom: '28px',
    gap: '4px',
  };

  const getTabStyle = (tab) => ({
    flex: 1,
    padding: '10px',
    border: 'none',
    borderRadius: radius.sm,
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 600,
    transition: 'all 0.15s ease',
    background: activeTab === tab ? colors.white : 'transparent',
    color: activeTab === tab ? colors.primary : colors.textSecondary,
    boxShadow: activeTab === tab ? shadow.sm : 'none',
  });

  const formStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  };

  const rowStyle = {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '12px',
  };

  const footerStyle = {
    textAlign: 'center',
    marginTop: '20px',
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
          <span style={{ fontSize: '40px', display: 'block', marginBottom: '6px' }}>🚽</span>
          <h1 style={{ fontSize: '24px', fontWeight: 800, color: colors.primary, margin: '0 0 4px 0' }}>
            Crear cuenta en LOO
          </h1>
          <p style={{ fontSize: '13px', color: colors.textSecondary, margin: 0 }}>
            Únete a la plataforma de baños #1 en México
          </p>
        </div>

        <div style={tabsStyle}>
          <button style={getTabStyle('usuario')} onClick={() => { setActiveTab('usuario'); setErrors({}); }}>
            👤 Usuario
          </button>
          <button style={getTabStyle('locatario')} onClick={() => { setActiveTab('locatario'); setErrors({}); }}>
            🏪 Locatario
          </button>
        </div>

        <form onSubmit={handleSubmit} style={formStyle}>
          {activeTab === 'usuario' ? (
            <>
              <div style={rowStyle}>
                <Input
                  label="Nombre completo"
                  value={userForm.nombre}
                  onChange={handleUserChange('nombre')}
                  placeholder="Juan Pérez"
                  error={errors.nombre}
                  required
                />
                <Input
                  label="Teléfono"
                  type="tel"
                  value={userForm.telefono}
                  onChange={handleUserChange('telefono')}
                  placeholder="5512345678"
                  error={errors.telefono}
                  required
                />
              </div>
              <Input
                label="Correo electrónico"
                type="email"
                value={userForm.email}
                onChange={handleUserChange('email')}
                placeholder="tu@email.com"
                error={errors.email}
                iconLeft="✉️"
                required
              />
              <Input
                label="Contraseña"
                type="password"
                value={userForm.password}
                onChange={handleUserChange('password')}
                placeholder="Mínimo 8 caracteres"
                error={errors.password}
                iconLeft="🔒"
                required
              />
              <Input
                label="Confirmar contraseña"
                type="password"
                value={userForm.confirmar}
                onChange={handleUserChange('confirmar')}
                placeholder="Repite tu contraseña"
                error={errors.confirmar}
                iconLeft="🔒"
                required
              />
            </>
          ) : (
            <>
              <div style={rowStyle}>
                <Input
                  label="Nombre completo"
                  value={partnerForm.nombre}
                  onChange={handlePartnerChange('nombre')}
                  placeholder="Juan Pérez"
                  error={errors.nombre}
                  required
                />
                <Input
                  label="Teléfono"
                  type="tel"
                  value={partnerForm.telefono}
                  onChange={handlePartnerChange('telefono')}
                  placeholder="5512345678"
                  error={errors.telefono}
                  required
                />
              </div>
              <Input
                label="Correo electrónico"
                type="email"
                value={partnerForm.email}
                onChange={handlePartnerChange('email')}
                placeholder="negocio@email.com"
                error={errors.email}
                iconLeft="✉️"
                required
              />
              <Input
                label="Nombre del negocio"
                value={partnerForm.nombre_negocio}
                onChange={handlePartnerChange('nombre_negocio')}
                placeholder="Ej. Cafetería El Centro"
                error={errors.nombre_negocio}
                iconLeft="🏪"
                required
              />
              <Input
                label="Contraseña"
                type="password"
                value={partnerForm.password}
                onChange={handlePartnerChange('password')}
                placeholder="Mínimo 8 caracteres"
                error={errors.password}
                iconLeft="🔒"
                required
              />
              <Input
                label="Confirmar contraseña"
                type="password"
                value={partnerForm.confirmar}
                onChange={handlePartnerChange('confirmar')}
                placeholder="Repite tu contraseña"
                error={errors.confirmar}
                iconLeft="🔒"
                required
              />
              <div style={{
                padding: '12px 14px',
                background: '#eff6ff',
                border: `1px solid #bfdbfe`,
                borderRadius: radius.md,
                fontSize: '12px',
                color: '#1d4ed8',
              }}>
                ℹ️ Tu solicitud será revisada por nuestro equipo antes de activar tu cuenta como locatario.
              </div>
            </>
          )}

          <Button type="submit" variant="primary" loading={loading} fullWidth size="lg">
            {activeTab === 'usuario' ? 'Crear cuenta gratis' : 'Enviar solicitud'}
          </Button>
        </form>

        <div style={footerStyle}>
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" style={linkStyle}>
            Inicia sesión
          </Link>
        </div>
      </div>
    </div>
  );
}
