import React from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { useAuth } from '../AuthProvider';

const ProtectedRoute = ({ children, requiredRole, requireTenant = false }) => {
  const { isAuthenticated, user, login, loading } = useAuth();
  const { tenant } = useParams();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    if (login && typeof login === 'function') {
      login();
    } else {
      return <Navigate to="/login" replace />;
    }
    return null;
  }

  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  if (requireTenant && !tenant) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;