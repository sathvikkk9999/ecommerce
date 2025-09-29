import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import apiService from '../../services/apiService';
import { useAuth } from '../../AuthProvider';
import TenantCreationModal from './TenantCreationModal';
import './AdminDashboard.css';
import '../pagination.css';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  
  const getActiveTab = () => {
    const path = location.pathname;
    if (path.includes('/tenants')) return 'tenants';
    return 'dashboard';
  };
  
  const [activeTab, setActiveTab] = useState(getActiveTab());
  const [tenants, setTenants] = useState([]);
  const [products, setProducts] = useState([]);
  const [stats, setStats] = useState({
    totalTenants: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,   // ← Match backend
    totalUsers: 0
  });
  const [loading, setLoading] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [message, setMessage] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // Load data from Spring Boot backend
      const [tenantsData, productsResponse, statsData] = await Promise.all([
        apiService.getTenants().catch(() => getMockTenants()),
        apiService.getAdminProducts().catch(() => ({ content: getMockProducts() })),
        apiService.getDashboardStats().catch(() => getMockStats())
      ]);
      
      setTenants(tenantsData);
      // Extract products array from paginated response
      setProducts(productsResponse?.content || productsResponse || []);
      setStats(statsData);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      // Fallback to mock data
      setTenants(getMockTenants());
      setProducts(getMockProducts());
      setStats(getMockStats());
    } finally {
      setLoading(false);
    }
  };

  // Mock data fallbacks for development
  const getMockTenants = () => [
    { id: 1, name: 'nike' } ,
    { id: 2, name: 'adidas' } ,
    { id: 3, name: 'samsung' } 
  ];

  const getMockProducts = () => [
    {
    id: 1,
    name: 'Product 1',
    category: 'Electronics',
    price: 99,
    quantity: 10,
    tenant: { id: 1, name: 'nike', displayName: 'Nike' }
    },
    {
    id: 2,
    name: 'Product 2',
    category: 'Electronics',
    price: 9,
    quantity: 103,
    tenant: { id: 2, name: 'adidas', displayName: 'Adidas' }
    },
    {
    id: 3,
    name: 'Product 3',
    category: 'Electronics',
    price: 99.99,
    quantity: 10,
    tenant: { id: 3, name: 'samsung', displayName: 'Samsung' }
    }
  ];

  const getMockStats = () => ({
    totalTenants: 3,
    activeTenants: 2,
    totalProducts: 3,
    revenue: 2450
  });

  const handleDeleteTenant = async (id) => {
    try {
      await apiService.deleteTenant(id);
      // Refresh the tenant list from backend to ensure consistency
      const updatedTenants = await apiService.getTenants();
      setTenants(updatedTenants);
      setMessage('Tenant deleted successfully');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Failed to delete tenant:', error);
      setMessage('Failed to delete tenant. Please try again.');
      setTimeout(() => setMessage(''), 3000);
    }
    setDeleteConfirm(null);
  };

  const confirmDelete = (tenant) => {
    setDeleteConfirm(tenant);
  };

  const handleCreateTenant = async (tenantData) => {
    try {
      await apiService.createTenantWithAdmin(tenantData);
      await loadDashboardData();
      setMessage('Tenant created successfully');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Failed to create tenant:', error);
      setMessage('Failed to create tenant. Please try again.');
      setTimeout(() => setMessage(''), 3000);
      throw error;
    }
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
  
  const handleTabChange = (tab) => {
    if (activeTab !== tab) {
      setActiveTab(tab);
      navigate(`/admin/${tab}`);
    }
  };

  const renderOverview = () => (
    <div className="overview-section">
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Tenants</h3>
          <div className="stat-number">{stats.totalTenants}</div>
        </div>
        <div className="stat-card">
          <h3>Active Tenants</h3>
          <div className="stat-number">{stats.activeTenants}</div>
        </div>
        <div className="stat-card">
          <h3>Total Products</h3>
          <div className="stat-number">{stats.totalProducts}</div>
        </div>
        <div className="stat-card">
          <h3>Revenue</h3>
          <div className="stat-number">₹{stats.revenue}</div>
        </div>
      </div>
      
      <div className="recent-activity">
        <h3>Recent Activity</h3>
        <div className="activity-list">
          <div className="activity-item">
            <span className="activity-time">2 hours ago</span>
            <span className="activity-text">New tenant registered: Tenant C</span>
          </div>
          <div className="activity-item">
            <span className="activity-time">5 hours ago</span>
            <span className="activity-text">Product approved for Tenant A</span>
          </div>
          <div className="activity-item">
            <span className="activity-time">1 day ago</span>
            <span className="activity-text">Tenant B updated product pricing</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderTenants = () => (
    <div className="tenants-section">
      <div className="section-header">
        <h3>Manage Tenants</h3>
        <button 
          className="btn-primary"
          onClick={() => setShowCreateModal(true)}
        >
          Add Tenant
        </button>
      </div>
      
      {message && (
        <div className={`message ${message.includes('success') ? 'success' : 'error'}`}>
          {message}
        </div>
      )}
      
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Display Name</th>
              <th>Status</th>
              <th>Description</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tenants.map(tenant => (
              <tr key={tenant.id}>
                <td>{tenant.name || 'N/A'}</td>
                <td>{tenant.display_name || tenant.displayName || 'N/A'}</td>
                <td>
                  <span className={`status ${(tenant.status || 'active').toLowerCase()}`}>
                    {tenant.status || 'Active'}
                  </span>
                </td>
                <td>{tenant.description || 'No description'}</td>
                <td>
                  <div className="action-buttons">
                    <button 
                      className="btn-danger"
                      onClick={() => confirmDelete(tenant)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderProducts = () => (
    <div className="products-section">
      <div className="section-header">
        <h3>All Products</h3>
        <div className="filter-controls">
          <select className="filter-select">
            <option>All Tenants</option>
            {tenants.map(tenant => (
              <option key={tenant.id} value={tenant.name}>{tenant.display_name || tenant.name}</option>
            ))}
          </select>
        </div>
      </div>
      
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Product Name</th>
              <th>Tenant</th>
              <th>Price</th>
              <th>Category</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {(products || []).map(product => (
              <tr key={product.id}>
                <td>{product.name || 'N/A'}</td>
                <td>{product.tenant?.displayName || product.tenant?.name || 'N/A'}</td>
                <td>₹{product.price || 0}</td>
                <td>{product.category || 'N/A'}</td>
                <td>
                  <div className="action-buttons">
                    <button className="btn-secondary">View</button>
                    <button className="btn-primary">Approve</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderTenantUsers = () => (
    <div className="tenant-users-section">
      <div className="section-header">
        <h3>Tenant Users</h3>
        <button className="btn-primary">Add New User</button>
      </div>
      
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Tenant</th>
              <th>Role</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>John Doe</td>
              <td>john@tenanta.com</td>
              <td>Tenant A</td>
              <td>Manager</td>
              <td><span className="status active">Active</span></td>
              <td>
                <div className="action-buttons">
                  <button className="btn-secondary">Edit</button>
                  <button className="btn-danger">Delete</button>
                </div>
              </td>
            </tr>
            <tr>
              <td>Jane Smith</td>
              <td>jane@tenantb.com</td>
              <td>Tenant B</td>
              <td>Admin</td>
              <td><span className="status active">Active</span></td>
              <td>
                <div className="action-buttons">
                  <button className="btn-secondary">Edit</button>
                  <button className="btn-danger">Delete</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="admin-dashboard">
      <header className="dashboard-header">
        <div className="header-left">
          <h1>Admin Dashboard</h1>
          <span className="user-info">Welcome, {user?.email}</span>
        </div>
        <div className="header-right">
          <button className="btn-secondary" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <div className="dashboard-content">
        <nav className="sidebar">
          <ul className="nav-menu">
            <li 
              className={activeTab === 'dashboard' ? 'active' : ''}
              onClick={() => handleTabChange('dashboard')}
            >
              📊 Dashboard
            </li>
            <li 
              className={activeTab === 'tenants' ? 'active' : ''}
              onClick={() => handleTabChange('tenants')}
            >
              👥 Tenants
            </li>
          </ul>
        </nav>

        <main className="main-content">
          {activeTab === 'dashboard' && renderOverview()}
          {activeTab === 'tenants' && renderTenants()}
        </main>
      </div>
      
      {deleteConfirm && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Confirm Delete</h3>
            <p>
              Are you sure you want to delete <strong>{deleteConfirm.displayName || deleteConfirm.name}</strong>?
              <br />
              This will also delete all products and orders for this tenant.
            </p>
            <div className="modal-actions">
              <button 
                className="btn-secondary" 
                onClick={() => setDeleteConfirm(null)}
              >
                Cancel
              </button>
              <button 
                className="btn-danger" 
                onClick={() => handleDeleteTenant(deleteConfirm.id)}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
      
      <TenantCreationModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSubmit={handleCreateTenant}
      />
    </div>
  );
};

export default AdminDashboard;