package com.example.ecommerce.service;

import org.keycloak.admin.client.Keycloak;
import org.keycloak.admin.client.KeycloakBuilder;
import org.keycloak.admin.client.resource.RealmResource;
import org.keycloak.admin.client.resource.UsersResource;
import org.keycloak.representations.idm.CredentialRepresentation;
import org.keycloak.representations.idm.RoleRepresentation;
import org.keycloak.representations.idm.UserRepresentation;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import jakarta.ws.rs.core.Response;
import java.util.Collections;

@Service
public class KeycloakAdminService {

    @Value("${keycloak.auth-server-url:http://localhost:8080}")
    private String keycloakUrl;

    @Value("${keycloak.realm:ecommerce}")
    private String realm;

    @Value("${keycloak.credentials.secret}")
    private String clientSecret;

    public void createTenantAdmin(String username, String email, String password) {
        System.out.println("Creating Keycloak user: " + username + " with email: " + email);
        System.out.println("Keycloak URL: " + keycloakUrl + ", Realm: " + realm);
        
        Keycloak keycloak = null;
        try {
            // Build Keycloak admin client using service account
            keycloak = KeycloakBuilder.builder()
                    .serverUrl(keycloakUrl)
                    .realm(realm)
                    .clientId("ecommerce-backend")
                    .clientSecret(clientSecret)
                    .grantType("client_credentials")
                    .build();

            System.out.println("Connected to Keycloak successfully");

            RealmResource realmResource = keycloak.realm(realm);
            UsersResource usersResource = realmResource.users();

            // Create user representation
            UserRepresentation user = new UserRepresentation();
            user.setUsername(username);
            user.setEmail(email);
            user.setEnabled(true);
            user.setEmailVerified(true);

            // Set password
            CredentialRepresentation credential = new CredentialRepresentation();
            credential.setType(CredentialRepresentation.PASSWORD);
            credential.setValue(password);
            credential.setTemporary(false);
            user.setCredentials(Collections.singletonList(credential));

            System.out.println("Creating user in Keycloak...");
            Response response = usersResource.create(user);
            System.out.println("Response status: " + response.getStatus());
            
            if (response.getStatus() == 201) {
                System.out.println("User created successfully in Keycloak");
                
                // Extract user ID from location header
                String location = response.getHeaderString("Location");
                if (location != null) {
                    String userId = location.substring(location.lastIndexOf('/') + 1);
                    System.out.println("User ID: " + userId);
                    
                    // Try to assign TENANT_ADMIN role
                    try {
                        RoleRepresentation tenantAdminRole = realmResource.roles().get("TENANT_ADMIN").toRepresentation();
                        usersResource.get(userId).roles().realmLevel().add(Collections.singletonList(tenantAdminRole));
                        System.out.println("TENANT_ADMIN role assigned successfully");
                    } catch (Exception roleError) {
                        System.out.println("Warning: Could not assign TENANT_ADMIN role: " + roleError.getMessage());
                        // Don't fail if role doesn't exist
                    }
                }
            } else if (response.getStatus() == 409) {
                throw new RuntimeException("User already exists in Keycloak");
            } else {
                throw new RuntimeException("Failed to create user in Keycloak. Status: " + response.getStatus());
            }

        } catch (Exception e) {
            System.err.println("Error creating user in Keycloak: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Failed to create tenant admin in Keycloak: " + e.getMessage(), e);
        } finally {
            if (keycloak != null) {
                try {
                    keycloak.close();
                } catch (Exception e) {
                    System.err.println("Error closing Keycloak connection: " + e.getMessage());
                }
            }
        }
    }

    public void deleteTenantAdmin(String username) {
        System.out.println("Deleting Keycloak user: " + username);
        
        Keycloak keycloak = null;
        try {
            // Build Keycloak admin client using service account
            keycloak = KeycloakBuilder.builder()
                    .serverUrl(keycloakUrl)
                    .realm(realm)
                    .clientId("ecommerce-backend")
                    .clientSecret(clientSecret)
                    .grantType("client_credentials")
                    .build();

            RealmResource realmResource = keycloak.realm(realm);
            UsersResource usersResource = realmResource.users();

            // Search for user by username
            var users = usersResource.search(username, true);
            
            if (users.isEmpty()) {
                System.out.println("Warning: User " + username + " not found in Keycloak");
                return;
            }
            
            if (users.size() > 1) {
                System.out.println("Warning: Multiple users found with username " + username);
            }
            
            // Delete the first matching user
            String userId = users.get(0).getId();
            usersResource.get(userId).remove();
            System.out.println("User " + username + " deleted successfully from Keycloak");
            
        } catch (Exception e) {
            System.err.println("Error deleting user from Keycloak: " + e.getMessage());
            e.printStackTrace();
            // Don't throw exception to avoid blocking tenant deletion
            System.out.println("Warning: Failed to delete user from Keycloak, but continuing with tenant deletion");
        } finally {
            if (keycloak != null) {
                try {
                    keycloak.close();
                } catch (Exception e) {
                    System.err.println("Error closing Keycloak connection: " + e.getMessage());
                }
            }
        }
    }
}