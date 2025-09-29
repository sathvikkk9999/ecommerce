package com.example.ecommerce.controllers;

import com.example.ecommerce.dto.CreateOrderItemDTO;
import com.example.ecommerce.dto.OrderDTO;
import com.example.ecommerce.entity.Order;
import com.example.ecommerce.entity.Product;
import com.example.ecommerce.service.FavoriteService;
import com.example.ecommerce.service.OrderService;
import com.example.ecommerce.util.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/{tenant}")
@RequiredArgsConstructor
public class UserController {

    private final OrderService orderService;
    private final FavoriteService favoriteService;

    // @PostMapping("/orders")
    // @PreAuthorize("hasRole('USER') or hasRole('TENANT_ADMIN')")
    // public OrderDTO createGlobalOrder(@PathVariable String tenant,
    //                                  @AuthenticationPrincipal Jwt jwt,
    //                                  @RequestBody List<CreateOrderItemDTO> itemsDto) {
    //     String username = JwtUtils.getUsername(jwt);
    //     // For global orders, we'll use the first product's tenant
    //     Order order = orderService.createOrder(tenant, username, itemsDto);
    //     return orderService.convertToDTO(order);
    // }

    // @GetMapping("/orders")
    // @PreAuthorize("hasRole('USER') or hasRole('TENANT_ADMIN')")
    // public Page<OrderDTO> getUserOrders(@PathVariable String tenant,
    //                                    @AuthenticationPrincipal Jwt jwt,
    //                                    @RequestParam(defaultValue = "0") int page,
    //                                    @RequestParam(defaultValue = "10") int size) {
    //     String username = JwtUtils.getUsername(jwt);
    //     return orderService.getUserOrdersByTenant(tenant, username, PageRequest.of(page, size));
    // }

    @PostMapping("/favourites/{productId}")
    @PreAuthorize("hasRole('USER') or hasRole('TENANT_ADMIN')")
    public void addToFavorites(@AuthenticationPrincipal Jwt jwt,
                              @PathVariable Long productId) {
        String username = JwtUtils.getUsername(jwt);
        favoriteService.addToFavorites(username, productId);
    }

    @DeleteMapping("/favourites/{productId}")
    @PreAuthorize("hasRole('USER') or hasRole('TENANT_ADMIN')")
    public void removeFromFavorites(@AuthenticationPrincipal Jwt jwt,
                                   @PathVariable Long productId) {
        String username = JwtUtils.getUsername(jwt);
        favoriteService.removeFromFavorites(username, productId);
    }

    @GetMapping("/favourites")
    @PreAuthorize("hasRole('USER') or hasRole('TENANT_ADMIN')")
    public List<Product> getFavorites(@AuthenticationPrincipal Jwt jwt) {
        String username = JwtUtils.getUsername(jwt);
        return favoriteService.getFavoriteProducts(username);
    }


    //un-used
    @GetMapping("/users/profile")
    @PreAuthorize("hasRole('USER') or hasRole('TENANT_ADMIN')")
    public Map<String, Object> getUserProfile(@AuthenticationPrincipal Jwt jwt) {
        Map<String, Object> profile = new HashMap<>();
        profile.put("username", JwtUtils.getUsername(jwt));
        profile.put("email", jwt.getClaimAsString("email"));
        profile.put("firstName", jwt.getClaimAsString("given_name"));
        profile.put("lastName", jwt.getClaimAsString("family_name"));
        return profile;
    }

    @GetMapping("/users/roles")
    @PreAuthorize("hasRole('USER') or hasRole('TENANT_ADMIN')")
    public List<String> getUserRoles(@AuthenticationPrincipal Jwt jwt) {
        return JwtUtils.getRoles(jwt, "ecommerce-backend");
    }
}