import React, { useState } from 'react';
import './TenantCreationModal.css';

const TenantCreationModal = ({ isOpen, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    tenantName: '',
    displayName: '',
    description: '',
    adminUsername: '',
    adminEmail: '',
    adminPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.tenantName.trim()) newErrors.tenantName = 'Tenant name is required';
    if (!formData.displayName.trim()) newErrors.displayName = 'Display name is required';
    if (!formData.adminUsername.trim()) newErrors.adminUsername = 'Admin username is required';
    if (!formData.adminEmail.trim()) newErrors.adminEmail = 'Admin email is required';
    if (!formData.adminPassword.trim()) newErrors.adminPassword = 'Admin password is required';
    
    if (formData.adminEmail && !/\S+@\S+\.\S+/.test(formData.adminEmail)) {
      newErrors.adminEmail = 'Invalid email format';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    try {
      await onSubmit(formData);
      setFormData({
        tenantName: '',
        displayName: '',
        description: '',
        adminUsername: '',
        adminEmail: '',
        adminPassword: ''
      });
      onClose();
    } catch (error) {
      console.error('Failed to create tenant:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal tenant-creation-modal">
        <div className="modal-header">
          <h3>Create New Tenant</h3>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        
        <form onSubmit={handleSubmit} className="tenant-form">
          <div className="form-section">
            <h4>Tenant Information</h4>
            <div className="form-group">
              <label>Tenant Name *</label>
              <input
                type="text"
                name="tenantName"
                value={formData.tenantName}
                onChange={handleChange}
                placeholder="e.g., nike, adidas"
                className={errors.tenantName ? 'error' : ''}
              />
              {errors.tenantName && <span className="error-text">{errors.tenantName}</span>}
            </div>
            
            <div className="form-group">
              <label>Display Name *</label>
              <input
                type="text"
                name="displayName"
                value={formData.displayName}
                onChange={handleChange}
                placeholder="e.g., Nike, Adidas"
                className={errors.displayName ? 'error' : ''}
              />
              {errors.displayName && <span className="error-text">{errors.displayName}</span>}
            </div>
            
            <div className="form-group">
              <label>Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Brief description of the tenant"
                rows="3"
              />
            </div>
          </div>

          <div className="form-section">
            <h4>Tenant Admin User</h4>
            <div className="form-group">
              <label>Username *</label>
              <input
                type="text"
                name="adminUsername"
                value={formData.adminUsername}
                onChange={handleChange}
                placeholder="Admin username"
                className={errors.adminUsername ? 'error' : ''}
              />
              {errors.adminUsername && <span className="error-text">{errors.adminUsername}</span>}
            </div>
            
            <div className="form-group">
              <label>Email *</label>
              <input
                type="email"
                name="adminEmail"
                value={formData.adminEmail}
                onChange={handleChange}
                placeholder="admin@tenant.com"
                className={errors.adminEmail ? 'error' : ''}
              />
              {errors.adminEmail && <span className="error-text">{errors.adminEmail}</span>}
            </div>
            
            <div className="form-group">
              <label>Password *</label>
              <input
                type="password"
                name="adminPassword"
                value={formData.adminPassword}
                onChange={handleChange}
                placeholder="Admin password"
                className={errors.adminPassword ? 'error' : ''}
              />
              {errors.adminPassword && <span className="error-text">{errors.adminPassword}</span>}
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Creating...' : 'Create Tenant'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TenantCreationModal;