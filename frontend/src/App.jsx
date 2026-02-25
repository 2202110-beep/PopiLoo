import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';

// Layouts
import AdminLayout from './components/layout/AdminLayout.jsx';
import PartnerLayout from './components/layout/PartnerLayout.jsx';

// Auth pages
import Login from './pages/auth/Login.jsx';
import Register from './pages/auth/Register.jsx';

// Customer pages
import CustomerHome from './pages/customer/Home.jsx';

// Partner pages
import PartnerDashboard from './pages/partner/Dashboard.jsx';
import BathroomManager from './pages/partner/BathroomManager.jsx';
import QRCodePage from './pages/partner/QRCodePage.jsx';
import Withdrawals from './pages/partner/Withdrawals.jsx';
import PartnerReviews from './pages/partner/Reviews.jsx';
import PartnerBusiness from './pages/partner/Business.jsx';

// Admin pages
import AdminDashboard from './pages/admin/Dashboard.jsx';
import Applications from './pages/admin/Applications.jsx';
import Users from './pages/admin/Users.jsx';
import AdminBathrooms from './pages/admin/Bathrooms.jsx';
import Transactions from './pages/admin/Transactions.jsx';
import Reports from './pages/admin/Reports.jsx';

import { colors } from './theme/index.js';
import { Spinner } from './components/common/index.jsx';

// ─── Protected Route ─────────────────────────────────────────────────────────
function ProtectedRoute({ children, requiredRole }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        background: colors.bgPage,
      }}>
        <Spinner size="lg" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user.role !== requiredRole) {
    if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
    if (user.role === 'partner') return <Navigate to="/partner/dashboard" replace />;
    return <Navigate to="/customer/home" replace />;
  }

  return children;
}

// ─── Home redirect ────────────────────────────────────────────────────────────
function HomeRedirect() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        background: colors.bgPage,
      }}>
        <Spinner size="lg" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
  if (user.role === 'partner') return <Navigate to="/partner/dashboard" replace />;
  return <Navigate to="/customer/home" replace />;
}

// ─── Placeholder pages for routes not yet built ───────────────────────────────
function PlaceholderPage({ title }) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '300px',
      gap: '12px',
    }}>
      <span style={{ fontSize: '48px' }}>🚧</span>
      <h2 style={{ color: colors.textPrimary, margin: 0 }}>{title}</h2>
      <p style={{ color: colors.textSecondary }}>Esta sección está en construcción.</p>
    </div>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              fontFamily: "'Inter', sans-serif",
              fontSize: '14px',
            },
          }}
        />
        <Routes>
          {/* Public */}
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/register/partner" element={<Register defaultTab="locatario" />} />

          {/* Customer */}
          <Route
            path="/customer/home"
            element={
              <ProtectedRoute requiredRole="customer">
                <CustomerHome />
              </ProtectedRoute>
            }
          />

          {/* Partner routes */}
          <Route
            path="/partner"
            element={
              <ProtectedRoute requiredRole="partner">
                <PartnerLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/partner/dashboard" replace />} />
            <Route path="dashboard" element={<PartnerDashboard />} />
            <Route path="business" element={<PartnerBusiness />} />
            <Route path="bathroom" element={<BathroomManager />} />
            <Route path="qr" element={<QRCodePage />} />
            <Route path="withdrawals" element={<Withdrawals />} />
            <Route path="reviews" element={<PartnerReviews />} />
          </Route>

          {/* Admin routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="applications" element={<Applications />} />
            <Route path="users" element={<Users />} />
            <Route path="bathrooms" element={<AdminBathrooms />} />
            <Route path="transactions" element={<Transactions />} />
            <Route path="reports" element={<Reports />} />
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
