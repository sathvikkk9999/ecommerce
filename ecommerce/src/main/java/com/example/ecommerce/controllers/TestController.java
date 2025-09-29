package com.example.ecommerce.controllers;

import com.example.ecommerce.service.KeycloakAdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/test")
@RequiredArgsConstructor
public class TestController {

    private final KeycloakAdminService keycloakAdminService;

    @PostMapping("/keycloak")
    @PreAuthorize("hasRole('PLATFORM_ADMIN')")
    public ResponseEntity<String> testKeycloak(@RequestParam String username, 
                                              @RequestParam String email, 
                                              @RequestParam String password) {
        try {
            keycloakAdminService.createTenantAdmin(username, email, password);
            return ResponseEntity.ok("User created successfully in Keycloak");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }
}