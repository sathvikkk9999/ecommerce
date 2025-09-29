# Spring Boot + Keycloak Integration Guide

## Backend Integration Requirements

### 1. Spring Boot API Endpoints

The frontend expects these REST endpoints:

#### Authentication (handled by Keycloak)
```
POST /api/auth/login
POST /api/auth/logout  
POST /api/auth/refresh
```

#### Tenants Management
```
GET    /api/tenants
POST   /api/tenants
PUT    /api/tenants/{id}
DELETE /api/tenants/{id}
PATCH  /api/tenants/{id}/toggle-status
```

#### Products Management
```
GET    /api/products
GET    /api/products?tenantId={id}
POST   /api/products
PUT    /api/products/{id}
DELETE /api/products/{id}
PATCH  /api/products/{id}/approve
```

#### Dashboard
```
GET /api/dashboard/stats
GET /api/dashboard/activity
```

#### Settings
```
GET /api/settings
PUT /api/settings
```

### 2. Expected Response Formats

#### Login Response
```json
{
  "token": "jwt-token-here",
  "refreshToken": "refresh-token-here",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "role": "admin"
  }
}
```

#### Tenant Object
```json
{
  "id": 1,
  "name": "Tenant Name",
  "email": "tenant@example.com",
  "status": "Active",
  "products": 15,
  "createdAt": "2024-01-01T00:00:00Z"
}
```

#### Product Object
```json
{
  "id": 1,
  "name": "Product Name",
  "description": "Product description",
  "price": 99.99,
  "tenant": "Tenant Name",
  "tenantId": 1,
  "status": "Active",
  "createdAt": "2024-01-01T00:00:00Z"
}
```

### 3. Keycloak Configuration

#### Required Keycloak Setup:
1. Create realm for your application
2. Create client for React frontend
3. Configure roles: `admin`, `tenant`
4. Set up CORS for React app origin

#### JWT Token Structure:
The frontend expects these claims in JWT:
- `email` or `preferred_username`
- `realm_access.roles[]` containing user roles
- `sub` for user ID

### 4. CORS Configuration

Add to Spring Boot application.properties:
```properties
# CORS Configuration
spring.web.cors.allowed-origins=http://localhost:3000
spring.web.cors.allowed-methods=GET,POST,PUT,DELETE,PATCH,OPTIONS
spring.web.cors.allowed-headers=*
spring.web.cors.allow-credentials=true
```

### 5. Security Configuration

Example Spring Security config:
```java
@EnableWebSecurity
public class SecurityConfig {
    
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .cors().and()
            .csrf().disable()
            .authorizeHttpRequests(authz -> authz
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers("/api/tenants/**").hasRole("ADMIN")
                .requestMatchers("/api/products/**").authenticated()
                .anyRequest().authenticated()
            )
            .oauth2ResourceServer(oauth2 -> oauth2
                .jwt(jwt -> jwt.jwtAuthenticationConverter(jwtAuthConverter()))
            );
        return http.build();
    }
}
```

## Frontend Configuration

### 1. Environment Variables

Create `.env` file:
```
REACT_APP_API_URL=http://localhost:8080/api
REACT_APP_KEYCLOAK_URL=http://localhost:8081
REACT_APP_KEYCLOAK_REALM=your-realm
REACT_APP_KEYCLOAK_CLIENT_ID=your-client-id
```

### 2. Development vs Production

The frontend includes fallback mock data for development when backend is not available.

### 3. Token Management

- JWT tokens stored in localStorage
- Automatic token refresh on 401 responses
- Automatic logout on refresh failure

## Testing Integration

1. Start Keycloak server
2. Start Spring Boot backend
3. Start React frontend
4. Test login flow with Keycloak users
5. Verify API calls work with JWT tokens

## Error Handling

The frontend handles:
- Network errors (fallback to mock data)
- 401 Unauthorized (token refresh)
- 403 Forbidden (role-based access)
- 500 Server errors (user-friendly messages)