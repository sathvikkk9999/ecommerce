import React from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { useAuth } from '../AuthProvider';

const TenantRoute = ({ children }) => {
  const { user } = useAuth();
  const { tenant } = useParams();

  // If user is tenant admin, ensure they can only access their own tenant
  if (user?.role === 'tenant' && user?.tenantName && user.tenantName !== tenant) {
    console.log(`Tenant admin ${user.tenantName} trying to access ${tenant}, redirecting to own tenant`);
    return <Navigate to={`/${user.tenantName}/manage`} replace />;
  }

  return children;
};

export default TenantRoute;