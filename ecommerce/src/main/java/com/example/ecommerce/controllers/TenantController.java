package com.example.ecommerce.controllers;

import com.example.ecommerce.dto.TenantCreationDTO;
import com.example.ecommerce.entity.Tenant;
import com.example.ecommerce.service.TenantService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/tenants")
@RequiredArgsConstructor
public class TenantController {

    private final TenantService tenantService;

    @PostMapping("/with-admin")
    @PreAuthorize("hasRole('PLATFORM_ADMIN')") // ResponseEntity-> wrppaer for http response( has status code, body, headers etc)
    public ResponseEntity<?> createTenantWithAdmin(@RequestBody TenantCreationDTO dto) {
        try {
            // Basic validation
            if (dto.getTenantName() == null || dto.getTenantName().trim().isEmpty()) {
                return ResponseEntity.badRequest().body("Tenant name is required");
            }
            if (dto.getAdminUsername() == null || dto.getAdminUsername().trim().isEmpty()) {
                return ResponseEntity.badRequest().body("Admin username is required");
            }
            if (dto.getAdminEmail() == null || dto.getAdminEmail().trim().isEmpty()) {
                return ResponseEntity.badRequest().body("Admin email is required");
            }
            if (dto.getAdminPassword() == null || dto.getAdminPassword().trim().isEmpty()) {
                return ResponseEntity.badRequest().body("Admin password is required");
            }
            
            Tenant tenant = tenantService.createTenantWithAdmin(dto);
            return ResponseEntity.ok(tenant);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Failed to create tenant: " + e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('PLATFORM_ADMIN')")
    public ResponseEntity<String> deleteTenant(@PathVariable Long id) {
        try {
            tenantService.deleteTenant(id);
            return ResponseEntity.ok("Tenant and all related data deleted successfully");
        } catch (RuntimeException e) {
            if (e.getMessage().contains("not found")) {
                return ResponseEntity.notFound().build();
            } else if (e.getMessage().contains("constraints")) {
                return ResponseEntity.status(409).body("Cannot delete tenant due to database constraints: " + e.getMessage());
            } else {
                return ResponseEntity.status(500).body("Internal server error: " + e.getMessage());
            }
        }
    }


    // not using
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('PLATFORM_ADMIN')")
    public Tenant updateTenant(@PathVariable Long id, @RequestBody Tenant tenant) {
        return tenantService.updateTenant(id, tenant);
    }

    // not using
    @PostMapping
    @PreAuthorize("hasRole('PLATFORM_ADMIN')")
    public Tenant createTenant(@RequestBody Tenant tenant) {
        return tenantService.createTenant(tenant);
    }


    @GetMapping
    @PreAuthorize("hasRole('PLATFORM_ADMIN')")
    public List<Tenant> getAllTenants() {
        return tenantService.getAllTenants();
    }

    @GetMapping("/public")
    public List<Tenant> getPublicTenants() {
        return tenantService.getAllTenants();
    }
}
