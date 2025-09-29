package com.example.ecommerce.controllers;

import com.example.ecommerce.dto.CreateOrderItemDTO;
import com.example.ecommerce.dto.OrderDTO;
import com.example.ecommerce.entity.Order;
import com.example.ecommerce.entity.Product;
import com.example.ecommerce.entity.Tenant;
import com.example.ecommerce.service.OrderService;
import com.example.ecommerce.service.ProductService;
import com.example.ecommerce.service.TenantService;
import com.example.ecommerce.util.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/shop")
@RequiredArgsConstructor
public class ShopController {

    private final ProductService productService;
    private final TenantService tenantService;
    private final OrderService orderService;

    @GetMapping("/products")
    @PreAuthorize("hasRole('USER') or hasRole('TENANT_ADMIN') or hasRole('PLATFORM_ADMIN')")
    public Page<Product> getAllProducts(@RequestParam(defaultValue = "0") int page, // Page<> holds subset of product objects, pagination metadata
                                       @RequestParam(defaultValue = "10") int size) {
        PageRequest pageRequest = PageRequest.of(page, size, org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "id"));
        return productService.getAllProductsPage(pageRequest);
    }

    @GetMapping("/products/category/{category}")
    @PreAuthorize("hasRole('USER') or hasRole('TENANT_ADMIN') or hasRole('PLATFORM_ADMIN')")
    public List<Product> getProductsByCategory(@PathVariable String category,
                                              @RequestParam(defaultValue = "0") int page,
                                              @RequestParam(defaultValue = "50") int size) {
        if (page == 0 && size >= 50) {
            // Return all products in category for shopping
            return productService.getProductsByCategory(category);
        }
        return productService.getProductsByCategory(category, PageRequest.of(page, size));
    }

    @GetMapping("/products/search")
    @PreAuthorize("hasRole('USER') or hasRole('TENANT_ADMIN') or hasRole('PLATFORM_ADMIN')")
    public List<Product> searchProducts(@RequestParam String name) {
        return productService.searchProducts(name);
    }


    @PostMapping("/orders")
    @PreAuthorize("hasRole('USER') or hasRole('TENANT_ADMIN')")
    public OrderDTO createGlobalOrder(@AuthenticationPrincipal Jwt jwt,
                                     @RequestBody List<CreateOrderItemDTO> itemsDto) {
        String username = JwtUtils.getUsername(jwt);
        Order order = orderService.createGlobalOrder(username, itemsDto);
        return orderService.convertToDTO(order);
    }

    // unused 
    @GetMapping("/tenants")
    @PreAuthorize("hasRole('USER') or hasRole('TENANT_ADMIN') or hasRole('PLATFORM_ADMIN')")
    public List<Tenant> getAllBrands() {
        return tenantService.getAllTenants();
    }

    // Product update/delete operations moved to /{tenant}/products controller for proper multi-tenancy
}