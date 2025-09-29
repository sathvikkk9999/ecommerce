import React, { createContext, useContext, useState, useEffect } from 'react';
import keycloak from './keycloak';

const AuthContext = createContext();

export const useAuth = () => { //custom hook
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [keycloakReady, setKeycloakReady] = useState(false); //if keycloak has been initialised or not

  useEffect(() => {
    const initKeycloak = async () => {
      try {
        console.log('AuthProvider: Starting Keycloak init');
        
        const authenticated = await keycloak.init({
          onLoad: 'login-required'
        });
        
        console.log('AuthProvider: Keycloak init complete, authenticated:', authenticated);
        console.log('AuthProvider: Token exists:', !!keycloak.token);
        console.log('AuthProvider: Token length:', keycloak.token?.length || 0);
        setKeycloakReady(true);
        setIsAuthenticated(authenticated);
        
        if (authenticated && keycloak.tokenParsed) {
          // Try to get enhanced user info from backend
          try {
            const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8081'}/auth/user`, {
              headers: {
                'Authorization': `Bearer ${keycloak.token}`,
                'Content-Type': 'application/json'
              }
            });
            
            if (response.ok) {
              const backendUserInfo = await response.json();
              console.log('Backend user info:', backendUserInfo);
              setUser(backendUserInfo);
            } else {
              console.warn('Backend /auth/user failed, using JWT fallback');
              // Fallback to JWT parsing
              const realmRoles = keycloak.tokenParsed.realm_access?.roles || [];
              let role = 'user';
              
              if (realmRoles.includes('PLATFORM_ADMIN')) role = 'admin';
              else if (realmRoles.includes('TENANT_ADMIN')) role = 'tenant';
              
              const userInfo = {
                id: keycloak.tokenParsed.sub,
                email: keycloak.tokenParsed.email || keycloak.tokenParsed.preferred_username,
                name: keycloak.tokenParsed.name || keycloak.tokenParsed.preferred_username,
                role: role
              };
              
              setUser(userInfo);
            }
          } catch (error) {
            console.error('Error fetching user info from backend:', error);
            // Fallback to JWT parsing
            const realmRoles = keycloak.tokenParsed.realm_access?.roles || [];
            let role = 'user';
            
            if (realmRoles.includes('PLATFORM_ADMIN')) role = 'admin';
            else if (realmRoles.includes('TENANT_ADMIN')) role = 'tenant';
            
            const userInfo = {
              id: keycloak.tokenParsed.sub,
              email: keycloak.tokenParsed.email || keycloak.tokenParsed.preferred_username,
              name: keycloak.tokenParsed.name || keycloak.tokenParsed.preferred_username,
              role: role
            };
            
            setUser(userInfo);
          }
        }
      } catch (error) {
        console.error('Keycloak initialization failed:', error);
        setKeycloakReady(false);
        setIsAuthenticated(false);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    initKeycloak();
  }, []);

  const login = () => {
    console.log('Login called, keycloakReady:', keycloakReady, 'keycloak.login exists:', !!keycloak.login);
    if (keycloakReady && keycloak && typeof keycloak.login === 'function') {
      try {
        keycloak.login();
      } catch (error) {
        console.error('Error calling keycloak.login:', error);
        // Fallback: redirect manually
        window.location.href = 'http://localhost:8080/realms/ecommerce/protocol/openid-connect/auth?client_id=ecommerce-frontend&redirect_uri=' + encodeURIComponent(window.location.origin) + '&response_type=code';
      }
    } else {
      console.warn('Keycloak not ready, manual redirect');
      // Manual redirect to Keycloak
      window.location.href = 'http://localhost:8080/realms/ecommerce/protocol/openid-connect/auth?client_id=ecommerce-frontend&redirect_uri=' + encodeURIComponent(window.location.origin) + '&response_type=code';
    }
  };

  const logout = () => {
    // Clear user state immediately
    setUser(null);
    setIsAuthenticated(false);
    
    // Clear any cached data
    localStorage.clear();
    sessionStorage.clear();
    
    if (keycloak && keycloak.logout) {
      // Keycloak logout will redirect and clear everything
      keycloak.logout({
        redirectUri: window.location.origin
      });
    } else {
      // Fallback: force reload to clear all state
      window.location.replace('/');
    }
  };

  const getToken = () => {
    const token = keycloak?.token;
    console.log('AuthProvider: getToken called, token exists:', !!token);
    return token;
  };
  
  const isTokenValid = () => {
    if (!keycloak || !keycloak.token) {
      console.log('AuthProvider: No token available');
      return false;
    }
    
    const now = Math.ceil(Date.now() / 1000);
    const tokenExp = keycloak.tokenParsed?.exp;
    const isValid = tokenExp && tokenExp > now;
    
    console.log('AuthProvider: Token validation - expires:', tokenExp, 'now:', now, 'valid:', isValid);
    return isValid;
  };

  const value = {
    isAuthenticated,
    user,
    login,
    logout,
    getToken,
    isTokenValid,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};