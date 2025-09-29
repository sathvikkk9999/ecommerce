import keycloak from '../keycloak';

// API service for Spring Boot backend integration
class ApiService {
  constructor() {
    this.baseURL = process.env.REACT_APP_API_URL || 'http://localhost:8081';
  }

  getTenantBaseURL(tenantName) {
    return `${this.baseURL}/${tenantName}`;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    
    // Ensure token is fresh
    try {
      await keycloak.updateToken(30);
    } catch (error) {
      console.error('Token refresh failed:', error);
      throw error;
    }

    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(keycloak.token && { 'Authorization': `Bearer ${keycloak.token}` }),
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);

      if (response.status === 401) {
        keycloak.login();
        return;
      }

      return this.handleResponse(response);
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  async handleResponse(response) {
    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || `HTTP ${response.status}`);
    }

    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      return response.json();
    }
    return response.text();
  }

  // Tenant endpoints
  async getTenants() {
    return this.request('/tenants/public');
  }

  // Shopping endpoints (all users can access)
  async getShopProducts(page = 0, size = 10) {
    return this.request(`/shop/products?page=${page}&size=${size}`);
  }

  async getShopProductsByCategory(category) {
    return this.request(`/shop/products/category/${category}`);
  }

  async searchShopProducts(name) {
    return this.request(`/shop/products/search?name=${name}`);
  }

  async getShopTenants() {
    return this.request('/shop/tenants');
  }

  async createTenant(tenantData) {
    return this.request('/tenants', {
      method: 'POST',
      body: JSON.stringify(tenantData),
    });
  }

  async createTenantWithAdmin(tenantData) {
    return this.request('/tenants/with-admin', {
      method: 'POST',
      body: JSON.stringify(tenantData),
    });
  }

  async updateTenant(id, tenantData) {
    return this.request(`/tenants/${id}`, {
      method: 'PUT',
      body: JSON.stringify(tenantData),
    });
  }

  async deleteTenant(id) {
    return this.request(`/tenants/${id}`, {
      method: 'DELETE',
    });
  }

  async toggleTenantStatus(id) {
    return this.request(`/tenants/${id}/toggle-status`, {
      method: 'PATCH',
    });
  }

  // Product endpoints
  async getProducts(tenantName = null, page = 0, size = 10) {
    if (tenantName) {
      return this.request(`/${tenantName}/products?page=${page}&size=${size}`);
    }
    return this.request('/products');
  }

  // Admin-specific endpoints
  async getAdminProducts(page = 0, size = 10) {
    return this.request(`/admin/products?page=${page}&size=${size}`);
  }

  async getAdminUsers() {
    return this.request('/admin/users');
  }

  async createProduct(productData, tenantName) {
    return this.request(`/${tenantName}/products`, {
      method: 'POST',
      body: JSON.stringify(productData),
    });
  }

  async updateProduct(id, productData, tenantName) {
    return this.request(`/${tenantName}/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(productData),
    });
  }

  async deleteProduct(id, tenantName) {
    return this.request(`/${tenantName}/products/${id}`, {
      method: 'DELETE',
    });
  }

  async approveProduct(id) {
    return this.request(`/products/${id}/approve`, {
      method: 'PATCH',
    });
  }

  // Dashboard endpoints
  async getDashboardStats() {
    return this.request('/admin/dashboard/stats');
  }

  async getRecentActivity() {
    return this.request('/dashboard/activity');
  }

  // Order endpoints
  async getOrders(tenantName = null, page = 0, size = 10) {
    if (tenantName) {
      return this.request(`/${tenantName}/orders?page=${page}&size=${size}`);
    }
    return this.request('/orders');
  }

  async createOrder(orderData, tenantName) {
    return this.request(`/${tenantName}/orders`, {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  }

  async updateOrder(id, orderData) {
    return this.request(`/orders/${id}`, {
      method: 'PUT',
      body: JSON.stringify(orderData),
    });
  }

  // Settings endpoints
  async getSettings() {
    return this.request('/settings');
  }

  async updateSettings(settings) {
    return this.request('/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
  }
}

export default new ApiService();