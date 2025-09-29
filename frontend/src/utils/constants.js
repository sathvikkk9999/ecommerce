// API endpoints that match Spring Boot backend
export const API_ENDPOINTS = {
  // Authentication
  LOGIN: '/auth/login',
  LOGOUT: '/auth/logout',
  REFRESH: '/auth/refresh',
  
  // Tenants
  TENANTS: '/tenants',
  TENANT_BY_ID: (id) => `/tenants/${id}`,
  TOGGLE_TENANT_STATUS: (id) => `/tenants/${id}/toggle-status`,
  
  // Products
  PRODUCTS: '/products',
  PRODUCT_BY_ID: (id) => `/products/${id}`,
  APPROVE_PRODUCT: (id) => `/products/${id}/approve`,
  
  // Dashboard
  DASHBOARD_STATS: '/dashboard/stats',
  RECENT_ACTIVITY: '/dashboard/activity',
  
  // Settings
  SETTINGS: '/settings'
};

// HTTP status codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500
};

// User roles (should match Spring Boot backend)
export const USER_ROLES = {
  ADMIN: 'admin',
  TENANT: 'tenant'
};

// Product status (should match Spring Boot backend)
export const PRODUCT_STATUS = {
  ACTIVE: 'Active',
  PENDING: 'Pending',
  INACTIVE: 'Inactive',
  REJECTED: 'Rejected'
};

// Tenant status (should match Spring Boot backend)
export const TENANT_STATUS = {
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
  SUSPENDED: 'Suspended'
};