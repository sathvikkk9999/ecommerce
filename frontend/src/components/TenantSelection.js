import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiService from '../services/apiService';
import { useAuth } from '../AuthProvider';
import './TenantSelection.css';

const TenantSelection = () => {
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  useEffect(() => {
    loadTenants();
  }, []);

  const loadTenants = async () => {
    setLoading(true);
    try {
      const data = await apiService.getShopTenants();
      setTenants(data || []);
    } catch (error) {
      console.error('TenantSelection: Failed to load tenants:', error);
      setTenants([]);
      alert('Failed to load brands. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };



  const handleTenantSelect = (tenant) => {
    navigate(`/${tenant.name}/catalog`);
  };

  const handleBrowseAll = () => {
    navigate('/shop/all-products');
  };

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

  const navigateToAdmin = () => {
    navigate('/admin/dashboard');
  };

  const navigateToTenantDashboard = () => {
    navigate('/');
  };

  return (
    <div className="tenant-selection">
      <header className="selection-header">
        <div className="header-left">
          <h1>Select a Brand</h1>
          <span className="user-info">Welcome, {user.email}</span>
        </div>
        <div className="header-right">
          {user.role === 'admin' && (
            <button className="btn-secondary" onClick={navigateToAdmin}>
              Admin Dashboard
            </button>
          )}
          {user.role === 'tenant' && (
            <button className="btn-secondary" onClick={navigateToTenantDashboard}>
              Back to Dashboard
            </button>
          )}
          <button className="btn-secondary" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <div className="selection-content">
        {loading ? (
          <div className="loading">Loading brands...</div>
        ) : tenants.length > 0 ? (
          <>
            <div className="browse-all-section">
              <button className="btn-primary browse-all-btn" onClick={handleBrowseAll}>
                🛍️ Browse All Products (All Brands)
              </button>
              <p>Or choose a specific brand below:</p>
            </div>
            <div className="tenant-grid">
            {tenants.map(tenant => (
              <div 
                key={tenant.id} 
                className="tenant-card"
                onClick={() => handleTenantSelect(tenant)}
              >
                <h3>{tenant.displayName || tenant.name}</h3>
                <p>{tenant.description || 'Brand products available'}</p>
                <button className="btn-primary">Shop Now</button>
              </div>
            ))}
          </div>
          </>
        ) : (
          <div className="no-tenants">
            <h3>No brands available</h3>
            <p>Please contact administrator to add brands.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TenantSelection;