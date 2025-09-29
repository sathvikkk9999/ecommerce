import keycloak from '../keycloak';

// Authentication service for Keycloak integration
class AuthService {
  constructor() {
    this.baseURL = process.env.REACT_APP_API_URL || 'http://localhost:8081/api';
  }

  async login() {
    return keycloak.login();
  }

  async logout() {
    return keycloak.logout();
  }

  getToken() {
    return keycloak.token;
  }

  isAuthenticated() {
    return keycloak.authenticated;
  }

  async getCurrentUser() {
    if (!keycloak.authenticated) {
      return null;
    }

    try {
      const response = await fetch(`${this.baseURL.replace('/api', '')}/auth/user`, {
        headers: {
          'Authorization': `Bearer ${keycloak.token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const userInfo = await response.json();
        // Map backend roles to frontend roles
        const roleMapping = {
          'PLATFORM_ADMIN': 'admin',
          'TENANT_ADMIN': 'tenant', 
          'USER': 'user'
        };
        
        return {
          ...userInfo,
          role: roleMapping[userInfo.roles?.[0]] || roleMapping[userInfo.role] || 'user'
        };
      }
    } catch (error) {
      console.error('Error fetching user info from backend:', error);
    }

    // Fallback to JWT parsing if backend call fails
    if (!keycloak.tokenParsed) return null;
    
    const realmRoles = keycloak.tokenParsed.realm_access?.roles || [];
    
    let role = 'user';
    if (realmRoles.includes('PLATFORM_ADMIN')) role = 'admin';
    else if (realmRoles.includes('TENANT_ADMIN')) role = 'tenant';
    else if (realmRoles.includes('USER')) role = 'user';

    return {
      id: keycloak.tokenParsed.sub,
      email: keycloak.tokenParsed.email || keycloak.tokenParsed.preferred_username,
      name: keycloak.tokenParsed.name || keycloak.tokenParsed.preferred_username,
      role: role
    };
  }

  async refreshAccessToken() {
    try {
      await keycloak.updateToken(30);
      return keycloak.token;
    } catch (error) {
      console.error('Token refresh failed:', error);
      throw error;
    }
  }

  // Legacy methods for backward compatibility
  async signup(userData) {
    // Signup should be handled through Keycloak admin or registration flow
    throw new Error('Signup should be handled through Keycloak registration');
  }

  setTokens() {
    // Not needed with Keycloak - tokens are managed automatically
  }

  clearTokens() {
    // Not needed with Keycloak - handled by logout
  }

  getUserFromToken() {
    return this.getCurrentUser();
  }
}

export default new AuthService();