package com.example.ecommerce.controllers;

import com.example.ecommerce.entity.User;
import com.example.ecommerce.service.UserService;
import com.example.ecommerce.util.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserService userService;

    @GetMapping("/user")
    public Map<String, Object> getCurrentUser(@AuthenticationPrincipal Jwt jwt) {
        String username = JwtUtils.getUsername(jwt);
        List<String> roles = JwtUtils.getRoles(jwt, "ecommerce-backend");
        
        // Create or update user in database
        User user = userService.createOrUpdateUser(username, jwt.getClaimAsString("email"), 
                jwt.getClaimAsString("given_name"), jwt.getClaimAsString("family_name"));
        
        Map<String, Object> userInfo = new HashMap<>();
        userInfo.put("id", user.getId());
        userInfo.put("username", username);
        userInfo.put("email", jwt.getClaimAsString("email"));
        userInfo.put("firstName", jwt.getClaimAsString("given_name"));
        userInfo.put("lastName", jwt.getClaimAsString("family_name"));
        userInfo.put("roles", roles);
        
        // Map roles to frontend format
        String role = "user"; // default
        if (roles.contains("PLATFORM_ADMIN")) {
            role = "admin";
        } else if (roles.contains("TENANT_ADMIN")) {
            role = "tenant";
        }
        userInfo.put("role", role);
        
        // Add tenant information dynamically
        if (user.getTenant() != null) {
            userInfo.put("tenantName", user.getTenant().getName());
        } else {
            userInfo.put("tenantName", null);
        }
        
        return userInfo;
    }


}