package com.example.ecommerce.service;

import com.example.ecommerce.entity.Tenant;
import com.example.ecommerce.entity.User;
import com.example.ecommerce.repositories.TenantRepository;
import com.example.ecommerce.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final TenantRepository tenantRepository;

    public User createOrGetUser(String username) {
        Optional<User> existingUser = userRepository.findByUsername(username);
        if (existingUser.isPresent()) {
            return existingUser.get();
        }
        
        User newUser = new User();
        newUser.setUsername(username);
        return userRepository.save(newUser);
    }

    public Optional<User> findByUsername(String username) {
        return userRepository.findByUsername(username);
    }

    public User createOrUpdateUser(String username, String email, String firstName, String lastName) {
        Optional<User> existingUser = userRepository.findByUsername(username);
        User user;
        
        if (existingUser.isPresent()) {
            user = existingUser.get();
            // Update user info from JWT
            user.setEmail(email);
            user.setFirstName(firstName);
            user.setLastName(lastName);
            
            // Check if user needs tenant association (for existing users)
            if (user.getTenant() == null) {
                Optional<Tenant> userTenant = findTenantForUser(username);
                if (userTenant.isPresent()) {
                    user.setTenant(userTenant.get());
                }
            }
        } else {
            user = new User();
            user.setUsername(username);
            user.setEmail(email);
            user.setFirstName(firstName);
            user.setLastName(lastName);
            
            // Dynamically find tenant for this user
            Optional<Tenant> userTenant = findTenantForUser(username);
            if (userTenant.isPresent()) {
                user.setTenant(userTenant.get());
            }
        }
        
        return userRepository.save(user);
    }

    private Optional<Tenant> findTenantForUser(String username) {
        // First check if this user is a tenant admin
        Optional<Tenant> tenantByAdmin = tenantRepository.findByAdminUsername(username);
        if (tenantByAdmin.isPresent()) {
            return tenantByAdmin;
        }
        
        // For regular users, no specific tenant assignment needed
        return Optional.empty();
    }
}