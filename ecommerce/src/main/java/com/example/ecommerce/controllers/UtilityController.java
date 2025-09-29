package com.example.ecommerce.controllers;

import com.example.ecommerce.entity.Tenant;
import com.example.ecommerce.entity.User;
import com.example.ecommerce.repositories.TenantRepository;
import com.example.ecommerce.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/utility")
@RequiredArgsConstructor
public class UtilityController {

    private final UserRepository userRepository;
    private final TenantRepository tenantRepository;

    @PostMapping("/fix-user-tenant-associations")
    @PreAuthorize("hasRole('PLATFORM_ADMIN')")
    public String fixUserTenantAssociations() {
        List<User> usersWithoutTenant = userRepository.findAll().stream()
            .filter(user -> user.getTenant() == null)
            .toList();
        
        int fixed = 0;
        for (User user : usersWithoutTenant) {
            Optional<Tenant> tenant = tenantRepository.findByAdminUsername(user.getUsername());
            if (tenant.isPresent()) {
                user.setTenant(tenant.get());
                userRepository.save(user);
                fixed++;
                System.out.println("Fixed association: " + user.getUsername() + " -> " + tenant.get().getName());
            }
        }
        
        return "Fixed " + fixed + " user-tenant associations";
    }
}