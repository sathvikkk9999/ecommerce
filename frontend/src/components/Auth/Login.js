import React, { useEffect } from 'react';
import { useAuth } from '../../AuthProvider';
import './Login.css';

const Login = () => {
  const { login } = useAuth();

  const handleLogin = () => {
    if (login && typeof login === 'function') {
      login();
    } else {
      console.error('Login function not available');
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2>Login</h2>
        <p>Please click the button below to login with Keycloak</p>
        <button onClick={handleLogin} className="login-btn">
          Login with Keycloak
        </button>
        
        <div className="demo-accounts">
          <p>Login with your Keycloak credentials</p>
          <p>Roles: PLATFORM_ADMIN, TENANT_ADMIN, USER</p>
        </div>
      </div>
    </div>
  );
};

export default Login;