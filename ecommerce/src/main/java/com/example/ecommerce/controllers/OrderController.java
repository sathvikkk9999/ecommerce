package com.example.ecommerce.controllers;

import com.example.ecommerce.dto.CreateOrderItemDTO;
import com.example.ecommerce.dto.OrderDTO;
import com.example.ecommerce.entity.Order;
import com.example.ecommerce.service.OrderService;
import com.example.ecommerce.util.JwtUtils;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
// import java.util.stream.Collectors;

@RestController
@RequestMapping("/{tenant}/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    @PreAuthorize("hasRole('USER') or hasRole('TENANT_ADMIN')")
    public OrderDTO createOrder(@PathVariable String tenant,
                                @AuthenticationPrincipal Jwt jwt,
                                @RequestBody List<CreateOrderItemDTO> itemsDto) {

        // List<String> roles = JwtUtils.getRoles(jwt, "ecommerce-backend");


        Order order = orderService.createOrder(tenant, JwtUtils.getUsername(jwt), itemsDto);
        return orderService.convertToDTO(order);
    }

    @GetMapping
    @PreAuthorize("hasRole('USER') or hasRole('TENANT_ADMIN')")
    public Page<OrderDTO> getOrders(@PathVariable String tenant,
                                   @AuthenticationPrincipal Jwt jwt,
                                   @RequestParam(defaultValue = "0") int page,
                                   @RequestParam(defaultValue = "10") int size) {

        // List<String> roles = JwtUtils.getRoles(jwt, "ecommerce-backend");
        return orderService.getUserOrdersByTenant(tenant, JwtUtils.getUsername(jwt), PageRequest.of(page, size));
    }
}


































//package com.example.ecommerce.controllers;
//
//import com.example.ecommerce.entity.Order;
//import com.example.ecommerce.entity.OrderItem;
//import com.example.ecommerce.service.OrderService;
//import com.example.ecommerce.util.JwtUtils;
//import org.springframework.security.access.prepost.PreAuthorize;
//import org.springframework.security.oauth2.jwt.Jwt;
//import org.springframework.security.core.annotation.AuthenticationPrincipal;
//import org.springframework.web.bind.annotation.*;
//
//import java.util.List;
//
//@RestController
//@RequestMapping("/{tenant}/orders")
//public class OrderController {
//
//    private final OrderService orderService;
//
//    public OrderController(OrderService orderService) {
//        this.orderService = orderService;
//    }
//
//    @PostMapping
//    @PreAuthorize("hasRole('USER') or hasRole('TENANT_ADMIN')")
//    public Order createOrder(@PathVariable String tenant,
//                             @AuthenticationPrincipal Jwt jwt,
//                             @RequestBody List<OrderItem> items) {
//
////        try {
//            List<String> roles = JwtUtils.getRoles(jwt, "ecommerce-backend");
//            if (roles.contains("TENANT") && !JwtUtils.getTenant(jwt).equals(tenant)) {
//                throw new RuntimeException("Unauthorized access to another tenant");
//            }
//            return orderService.createOrder(tenant, JwtUtils.getUsername(jwt), items);
////        } catch (Exception e) {
////            e.printStackTrace();
////            throw e;
////        }
//    }
//
//    @GetMapping
//    @PreAuthorize("hasRole('USER') or hasRole('TENANT_ADMIN')")
//    public List<Order> getOrders(@PathVariable String tenant,
//                                 @AuthenticationPrincipal Jwt jwt) {
//
//        List<String> roles = JwtUtils.getRoles(jwt, "ecommerce-backend");
//        if (roles.contains("TENANT") && !JwtUtils.getTenant(jwt).equals(tenant)) {
//            throw new RuntimeException("Unauthorized access to another tenant");
//        }
//
//        return orderService.getOrdersByTenantAndUsername(tenant, JwtUtils.getUsername(jwt));
//    }
//}
