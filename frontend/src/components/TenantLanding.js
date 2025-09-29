import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../AuthProvider';
import './TenantLanding.css';

const TenantLanding = () => {
  const navigate = useNavigate();
  const { tenant } = useParams();
  const { user, logout } = useAuth();
  const tenantName = tenant || 'unknown';

  // Validate that user can access this tenant
  React.useEffect(() => {
    if (user?.tenantName && user.tenantName !== tenant) {
      console.warn(`User ${user.email} trying to access ${tenant} but belongs to ${user.tenantName}`);
      navigate(`/${user.tenantName}`, { replace: true });
    }
  }, [tenant, user, navigate]);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Force reload to clear all cached state
      window.location.replace('/');
    }
  };

  const goToManage = () => {
    navigate(`/${tenantName}/manage`);
  };

  const goToAllBrands = () => {
    navigate('/brands');
  };

  return (
    <div className="tenant-landing">
      <header className="landing-header">
        <div className="header-left">
          <h1>{tenantName.toUpperCase()} Dashboard</h1>
          <span className="user-info">Welcome, {user.email}</span>
        </div>
        <div className="header-right">
          <button className="btn-secondary" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <div className="landing-content">
        <div className="brand-info">
          <h2>Welcome to {tenantName.toUpperCase()} Dashboard</h2>
          <p>Manage your products and shop as a customer</p>
        </div>

        <div className="action-cards">
          <div className="action-card" onClick={goToManage}>
            <div className="card-icon">🛠️</div>
            <h3>Manage Products</h3>
            <p>Add, edit, and manage your {tenantName} products</p>
            <button className="btn-primary">Go to Management</button>
          </div>

          <div className="action-card" onClick={goToAllBrands}>
            <div className="card-icon">🛍️</div>
            <h3>Shopping</h3>
            <p>Browse and purchase products from all brands</p>
            <button className="btn-primary">Start Shopping</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TenantLanding;