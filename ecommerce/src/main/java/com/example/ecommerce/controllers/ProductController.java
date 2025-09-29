package com.example.ecommerce.controllers;

import com.example.ecommerce.entity.Product;
import com.example.ecommerce.entity.Tenant;
import com.example.ecommerce.repositories.TenantRepository;
import com.example.ecommerce.service.ProductService;
import com.example.ecommerce.util.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/{tenant}/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;
    private final TenantRepository tenantRepository;

    @PostMapping
    @PreAuthorize("hasRole('TENANT_ADMIN')")
    public Product addProduct(@PathVariable String tenant, 
                             @AuthenticationPrincipal Jwt jwt,
                             @RequestBody Product product) {
        validateTenantOwnership(jwt, tenant);
        return productService.addProduct(tenant, product);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('TENANT_ADMIN')")
    public Product updateProduct(@PathVariable String tenant,
                                @PathVariable Long id, 
                                @AuthenticationPrincipal Jwt jwt,
                                @RequestBody Product product) {
        validateTenantOwnership(jwt, tenant);
        return productService.updateProduct(id, product);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('TENANT_ADMIN')")
    public void deleteProduct(@PathVariable String tenant,
                             @PathVariable Long id,
                             @AuthenticationPrincipal Jwt jwt) {
        validateTenantOwnership(jwt, tenant);
        productService.deleteProduct(id);
    }

    @GetMapping
    @PreAuthorize("hasRole('TENANT_ADMIN') or hasRole('USER') or hasRole('PLATFORM_ADMIN')")
    public Page<Product> getProducts(@PathVariable String tenant,
                                     @RequestParam(defaultValue = "0") int page,
                                     @RequestParam(defaultValue = "10") int size,
                                     @AuthenticationPrincipal Jwt jwt) {
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "id"));
        return productService.getProductsByTenantPage(tenant, pageRequest);
    }

    @GetMapping("/category/{category}")
    public List<Product> getProductsByCategory(@PathVariable String tenant,
                                               @PathVariable String category,
                                               @RequestParam(defaultValue = "0") int page,
                                               @RequestParam(defaultValue = "10") int size) {
        return productService.getProductsByCategory(tenant, category, PageRequest.of(page, size));
    }

    @GetMapping("/search")
    public List<Product> searchProducts(@PathVariable String tenant, @RequestParam String name) {
        return productService.searchProductsByTenant(tenant, name);
    }

    private void validateTenantOwnership(Jwt jwt, String tenant) {
        String username = JwtUtils.getUsername(jwt);
        System.out.println("User " + username + " accessing tenant: " + tenant);
        
        // Find the user's actual tenant
        Optional<Tenant> userTenant = tenantRepository.findByAdminUsername(username);
        
        if (userTenant.isEmpty()) {
            // Check if the requested tenant exists and if username suggests it belongs to this tenant
            Optional<Tenant> requestedTenant = tenantRepository.findByName(tenant);
            if (requestedTenant.isPresent() && username.toLowerCase().contains(tenant.toLowerCase())) {
                System.out.println("Allowing access based on username pattern: " + username + " -> " + tenant);
                return;
            }
            throw new RuntimeException("User " + username + " is not associated with any tenant");
        }
        
        if (!userTenant.get().getName().equals(tenant)) {
            throw new RuntimeException("User " + username + " cannot access tenant " + tenant + ". User belongs to tenant: " + userTenant.get().getName());
        }
        
        System.out.println("Tenant ownership validated: " + username + " can access " + tenant);
    }

    private String getTenantFromUsername(String username) {
        // For tenant admin users, extract tenant from JWT claims or username pattern
        // This should be improved to get tenant from user profile or JWT claims
        // For now, we'll allow access to the requested tenant if user has TENANT_ADMIN role
        return null; // Will be validated by security layer
    }
}
