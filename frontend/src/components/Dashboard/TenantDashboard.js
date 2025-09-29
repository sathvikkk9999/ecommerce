import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import apiService from '../../services/apiService';
import { useAuth } from '../../AuthProvider';
import './TenantDashboard.css';
import '../pagination.css';

const TenantDashboard = () => {
  const navigate = useNavigate();
  const { tenant } = useParams();
  const location = useLocation();
  const { user, logout } = useAuth();
  
  const getActiveTab = () => {
    const path = location.pathname;
    if (path.includes('/orders')) return 'orders';
    return 'products';
  };
  
  const [activeTab, setActiveTab] = useState(getActiveTab());
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const pageSize = 10;
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    availableQuantity: ''
  });

  useEffect(() => {
    // Validate that user can access this tenant
    if (user?.tenantName && user.tenantName !== tenant) {
      console.warn(`User ${user.email} trying to access ${tenant} but belongs to ${user.tenantName}`);
      navigate(`/${user.tenantName}`);
      return;
    }
    loadDashboardData(0);
  }, [tenant, user]);

  const loadDashboardData = async (page = 0) => {
    setLoading(true);
    try {
      const [productsData, ordersData] = await Promise.all([
        apiService.getProducts(tenant, page, pageSize),
        apiService.getOrders(tenant, 0, 10)
      ]);
      
      if (productsData && productsData.content) {
        setProducts(productsData.content);
        setTotalPages(productsData.totalPages);
        setTotalElements(productsData.totalElements);
        setCurrentPage(page);
      } else {
        setProducts(productsData || []);
      }
      
      if (ordersData && ordersData.content) {
        setOrders(ordersData.content);
      } else {
        setOrders(ordersData || []);
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      setProducts([]);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };



  const handleAddProduct = () => {
    setEditingProduct(null);
    setFormData({ name: '', description: '', price: '', category: '', availableQuantity: '' });
    setShowModal(true);
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description || '',
      price: product.price.toString(),
      category: product.category,
      availableQuantity: (product.quantity || 0).toString()
    });
    setShowModal(true);
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await apiService.deleteProduct(id, tenant);
        // Reload the current page to ensure consistency
        await loadDashboardData(currentPage);
      } catch (error) {
        console.error('Failed to delete product:', error);
        alert('Failed to delete product. Please try again.');
      }
    }
  };

  const handleSubmitProduct = async (e) => {
    e.preventDefault();
    try {
      const productData = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        category: formData.category,
        quantity: parseInt(formData.availableQuantity)
      };

      if (editingProduct) {
        const updatedProduct = await apiService.updateProduct(editingProduct.id, productData, tenant);
        setProducts(products.map(p => p.id === editingProduct.id ? updatedProduct : p));
      } else {
        const newProduct = await apiService.createProduct(productData, tenant);
        setProducts([...products, newProduct]);
      }
      
      setShowModal(false);
      setFormData({ name: '', description: '', price: '', category: '', availableQuantity: '' });
    } catch (error) {
      console.error('Failed to save product:', error);
      alert('Failed to save product. Please try again.');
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
    setActiveTab(tab);
    navigate(`/${tenant}/manage/${tab}`);
  };
  
  const goToDashboard = () => {
    navigate(`/${tenant}`);
  };

  const renderProducts = () => (
    <div className="products-section">
      <div className="section-header">
        <h3>Product Management</h3>
        <button className="btn-primary" onClick={handleAddProduct}>
          Add Product
        </button>
      </div>
      
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Description</th>
              <th>Price</th>
              <th>Category</th>
              <th>Quantity</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr>
                <td colSpan="6" style={{textAlign: 'center', padding: '20px', color: '#666'}}>
                  No products found for {tenant}. Click "Add Product" to create your first product.
                </td>
              </tr>
            ) : (
              products.map(product => (
                <tr key={product.id}>
                  <td>{product.name}</td>
                  <td>{product.description}</td>
                  <td>₹{product.price}</td>
                  <td>{product.category}</td>
                  <td>{product.quantity}</td>
                  <td>
                    <div className="action-buttons">
                      <button 
                        className="btn-secondary"
                        onClick={() => handleEditProduct(product)}
                      >
                        Edit
                      </button>
                      <button 
                        className="btn-danger"
                        onClick={() => handleDeleteProduct(product.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        
        {totalPages > 1 && (
          <div className="pagination">
            <button 
              className="btn-secondary" 
              onClick={() => loadDashboardData(currentPage - 1)}
              disabled={currentPage === 0}
            >
              Previous
            </button>
            <span className="page-info">
              Page {currentPage + 1} of {totalPages} ({totalElements} products)
            </span>
            <button 
              className="btn-secondary" 
              onClick={() => loadDashboardData(currentPage + 1)}
              disabled={currentPage >= totalPages - 1}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );

  const renderOrders = () => (
    <div className="orders-section">
      <div className="section-header">
        <h3>Order Management</h3>
      </div>
      
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Product Name</th>
              <th>Buyer Name</th>
              <th>Buyer Email</th>
              <th>Quantity</th>
              <th>Amount</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(order => (
              <tr key={order.id}>
                <td>{order.productName}</td>
                <td>{order.buyerName}</td>
                <td>{order.buyerEmail}</td>
                <td>{order.quantity}</td>
                <td>₹{order.amount}</td>
                <td>{order.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderModal = () => (
    showModal && (
      <div className="modal-overlay" onClick={() => setShowModal(false)}>
        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h3>{editingProduct ? 'Edit Product' : 'Add Product'}</h3>
            <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
          </div>
          
          <form onSubmit={handleSubmitProduct} className="product-form">
            <div className="form-group">
              <label>Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                required
              />
            </div>
            
            <div className="form-group">
              <label>Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                required
              />
            </div>
            
            <div className="form-group">
              <label>Price</label>
              <input
                type="number"
                step="0.01"
                value={formData.price}
                onChange={(e) => setFormData({...formData, price: e.target.value})}
                required
              />
            </div>
            
            <div className="form-group">
              <label>Category</label>
              <input
                type="text"
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value})}
                required
              />
            </div>
            
            <div className="form-group">
              <label>Quantity</label>
              <input
                type="number"
                value={formData.availableQuantity}
                onChange={(e) => setFormData({...formData, availableQuantity: e.target.value})}
                required
              />
            </div>
            
            <div className="form-actions">
              <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                {editingProduct ? 'Update' : 'Add'} Product
              </button>
            </div>
          </form>
        </div>
      </div>
    )
  );

  return (
    <div className="tenant-dashboard">
      <header className="dashboard-header">
        <div className="header-left">
          <h1>Welcome to {tenant} Dashboard</h1>
          <span className="user-info">Welcome, {user.email}</span>
        </div>
        <div className="header-right">
          <button className="btn-secondary" onClick={goToDashboard}>
            Back to Dashboard
          </button>
          <button className="btn-secondary" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <div className="dashboard-content">
        <nav className="sidebar">
          <ul className="nav-menu">
            <li 
              className={activeTab === 'products' ? 'active' : ''}
              onClick={() => handleTabChange('products')}
            >
              📦 Products
            </li>
            <li 
              className={activeTab === 'orders' ? 'active' : ''}
              onClick={() => handleTabChange('orders')}
            >
              📋 Orders
            </li>
          </ul>
        </nav>

        <main className="main-content">
          {activeTab === 'products' && renderProducts()}
          {activeTab === 'orders' && renderOrders()}
        </main>
      </div>

      {renderModal()}
    </div>
  );
};

export default TenantDashboard;