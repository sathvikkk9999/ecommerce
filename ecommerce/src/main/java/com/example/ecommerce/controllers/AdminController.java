package com.example.ecommerce.controllers;

import com.example.ecommerce.dto.DashboardStatsDTO;
import com.example.ecommerce.entity.Product;
import com.example.ecommerce.entity.User;
import com.example.ecommerce.repositories.OrderRepository;
import com.example.ecommerce.repositories.ProductRepository;
import com.example.ecommerce.repositories.TenantRepository;
import com.example.ecommerce.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
public class AdminController {

    private final TenantRepository tenantRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;

    @GetMapping("/dashboard/stats")
    @PreAuthorize("hasRole('PLATFORM_ADMIN')")
    public DashboardStatsDTO getDashboardStats() {
        long totalTenants = tenantRepository.count();
        long totalProducts = productRepository.count();
        long totalOrders = orderRepository.count();
        long totalUsers = userRepository.count();
        
        double totalRevenue = orderRepository.findAll().stream()
                .mapToDouble(order -> order.getTotalAmount())
                .sum();

        return new DashboardStatsDTO(totalTenants, totalProducts, totalOrders, totalRevenue, totalUsers);
    }

    @GetMapping("/tenant-users")
    @PreAuthorize("hasRole('PLATFORM_ADMIN')")
    public Page<User> getTenantUsers(@RequestParam(required = false) String tenant,
                                    @RequestParam(defaultValue = "0") int page,
                                    @RequestParam(defaultValue = "10") int size) {
        if (tenant != null && !tenant.isEmpty()) {
            return userRepository.findByTenant(tenant, PageRequest.of(page, size));
        }
        return userRepository.findAll(PageRequest.of(page, size));
    }

      // not using
    @GetMapping("/products")
    @PreAuthorize("hasRole('PLATFORM_ADMIN')")
    public Page<Product> getAllProducts(@RequestParam(defaultValue = "0") int page,
                                       @RequestParam(defaultValue = "10") int size) {
        return productRepository.findAll(PageRequest.of(page, size));
    }

    //not using
    @GetMapping("/users")
    @PreAuthorize("hasRole('PLATFORM_ADMIN')")
    public Page<User> getAllUsers(@RequestParam(defaultValue = "0") int page,
                                 @RequestParam(defaultValue = "10") int size) {
        return userRepository.findAll(PageRequest.of(page, size));
    }
}