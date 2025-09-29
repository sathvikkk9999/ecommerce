import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import Signup from './components/Auth/Signup';
import TenantSelection from './components/TenantSelection';
import TenantLanding from './components/TenantLanding';
import AdminDashboard from './components/Dashboard/AdminDashboard';
import TenantDashboard from './components/Dashboard/TenantDashboard';
import ProductCatalog from './components/User/ProductCatalog';
import AllProducts from './components/User/AllProducts';
import Cart from './components/User/Cart';
import Checkout from './components/User/Checkout';
import OrderHistory from './components/User/OrderHistory';
import Favourites from './components/User/Favourites';
import ProtectedRoute from './components/ProtectedRoute';
import TenantRoute from './components/TenantRoute';
import { AuthProvider, useAuth } from './AuthProvider';
import ErrorBoundary from './components/ErrorBoundary';
import './App.css';

function HomePage() {
  const { user } = useAuth();
  
  console.log('HomePage render:', { user });
  
  if (user?.role === 'admin') {
    console.log('Redirecting to admin dashboard');
    return <Navigate to="/admin/dashboard" replace />;
  }
  if (user?.role === 'tenant') {
    const tenantName = user?.tenantName;
    if (tenantName) {
      console.log('Redirecting tenant admin to:', `/${tenantName}`);
      return <Navigate to={`/${tenantName}`} replace />;
    } else {
      console.log('Tenant admin without tenantName, redirecting to brands');
      return <Navigate to="/brands" replace />;
    }
  }
  console.log('Rendering TenantSelection');
  return <TenantSelection />;
}

function AppContent() {
  const { user, loading, isAuthenticated } = useAuth();
  
  console.log('AppContent render:', { user, loading, isAuthenticated });

  if (loading) {
    return <div style={{color: 'white', padding: '20px', fontSize: '18px'}}>Loading authentication...</div>;
  }

  // If not authenticated, Keycloak will handle redirect automatically
  if (!isAuthenticated) {
    return <div style={{color: 'white', padding: '20px', fontSize: '18px'}}>Redirecting to login...</div>;
  }

  // If authenticated, show protected routes
  return (
    <Router>
      <Routes>
        {/* Home Route - No ProtectedRoute wrapper needed since we already checked auth */}
        <Route path="/" element={<HomePage />} />
        
        {/* Brand Selection */}
        <Route path="/brands" element={
          user?.role === 'admin' ? <Navigate to="/admin/dashboard" replace /> : <TenantSelection />
        } />
        
        {/* All Products (Cross-Brand Shopping) */}
        <Route path="/shop/all-products" element={<AllProducts />} />
        
        {/* Admin Routes */}
        <Route path="/admin" element={
          user?.role === 'admin' ? <Navigate to="/admin/dashboard" replace /> : <Navigate to="/" replace />
        } />
        <Route path="/admin/*" element={
          user?.role === 'admin' ? <AdminDashboard /> : <Navigate to="/" replace />
        } />
        
        {/* Tenant Landing Page */}
        <Route path="/:tenant" element={
          user?.role === 'tenant' ? <TenantLanding /> : <Navigate to="/:tenant/catalog" replace />
        } />
        
        {/* Tenant Management Routes */}
        <Route path="/:tenant/manage/*" element={
          user?.role === 'tenant' ? (
            <TenantRoute>
              <TenantDashboard />
            </TenantRoute>
          ) : <Navigate to="/" replace />
        } />
        
        {/* User Shopping Routes */}
        <Route path="/:tenant/catalog" element={
          user?.role === 'admin' ? <Navigate to="/admin/dashboard" replace /> : <ProductCatalog />
        } />
        <Route path="/:tenant/cart" element={
          user?.role === 'admin' ? <Navigate to="/admin/dashboard" replace /> : <Cart />
        } />
        <Route path="/:tenant/checkout" element={
          user?.role === 'admin' ? <Navigate to="/admin/dashboard" replace /> : <Checkout />
        } />
        <Route path="/:tenant/orders" element={
          user?.role === 'admin' ? <Navigate to="/admin/dashboard" replace /> : <OrderHistory />
        } />
        <Route path="/:tenant/favourites" element={
          user?.role === 'admin' ? <Navigate to="/admin/dashboard" replace /> : <Favourites />
        } />
        
        {/* Fallback - Redirect admin to dashboard, others to home */}
        <Route path="*" element={
          user?.role === 'admin' ? <Navigate to="/admin/dashboard" replace /> : <Navigate to="/" replace />
        } />
      </Routes>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;