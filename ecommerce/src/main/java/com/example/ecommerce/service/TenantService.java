package com.example.ecommerce.service;

import com.example.ecommerce.dto.TenantCreationDTO;
import com.example.ecommerce.entity.Tenant;
import com.example.ecommerce.entity.User;
import com.example.ecommerce.repositories.TenantRepository;
import com.example.ecommerce.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TenantService {

    private final TenantRepository tenantRepository;
    private final UserRepository userRepository;
    private final KeycloakAdminService keycloakAdminService;

    public Tenant createTenant(Tenant tenant) {
        return tenantRepository.save(tenant);
    }

    @Transactional
    public Tenant createTenantWithAdmin(TenantCreationDTO dto) {
        // Create tenant in database
        Tenant tenant = new Tenant();
        tenant.setName(dto.getTenantName());
        tenant.setDisplayName(dto.getDisplayName());
        tenant.setDescription(dto.getDescription());
        tenant.setAdminUsername(dto.getAdminUsername());
        
        Tenant savedTenant = tenantRepository.save(tenant);
        
        try {
            // Create tenant admin user in Keycloak
            keycloakAdminService.createTenantAdmin(
                dto.getAdminUsername(), 
                dto.getAdminEmail(), 
                dto.getAdminPassword()
            );
            
            // Create or update user in database and associate with tenant
            User adminUser = userRepository.findByUsername(dto.getAdminUsername())
                .orElse(new User());
            adminUser.setUsername(dto.getAdminUsername());
            adminUser.setEmail(dto.getAdminEmail());
            adminUser.setTenant(savedTenant);
            userRepository.save(adminUser);
            
        } catch (Exception e) {
            // Rollback tenant creation if Keycloak user creation fails
            tenantRepository.delete(savedTenant);
            throw new RuntimeException("Failed to create tenant admin user: " + e.getMessage(), e);
        }
        
        return savedTenant;
    }

    @Transactional
    public void deleteTenant(Long id) {
        // Get tenant to retrieve admin username before deletion
        Tenant tenant = tenantRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Tenant not found with id: " + id));
        
        String adminUsername = tenant.getAdminUsername();
        
        try {
            // First delete from Keycloak if admin username exists
            if (adminUsername != null && !adminUsername.trim().isEmpty()) {
                System.out.println("Deleting Keycloak user for tenant: " + tenant.getName() + ", username: " + adminUsername);
                keycloakAdminService.deleteTenantAdmin(adminUsername);
                
                // Remove tenant association from user (don't delete user, just unlink)
                userRepository.findByUsername(adminUsername).ifPresent(user -> {
                    user.setTenant(null);
                    userRepository.save(user);
                });
            }
            
            // Then delete from database - CASCADE constraints will handle all related data deletion
            tenantRepository.deleteById(id);
            System.out.println("Tenant deleted successfully: " + tenant.getName());
            
        } catch (Exception e) {
            throw new RuntimeException("Failed to delete tenant due to database constraints: " + e.getMessage(), e);
        }
    }

    public Tenant updateTenant(Long id, Tenant updatedTenant) {
        Tenant tenant = tenantRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Tenant not found"));
        tenant.setName(updatedTenant.getName());
        return tenantRepository.save(tenant);
    }

    public List<Tenant> getAllTenants() {
        return tenantRepository.findAll();
    }
}
