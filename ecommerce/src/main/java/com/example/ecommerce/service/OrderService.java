package com.example.ecommerce.service;
//package com.example.ecommerce.service;

import com.example.ecommerce.dto.CreateOrderItemDTO;
import com.example.ecommerce.dto.OrderDTO;
import com.example.ecommerce.dto.OrderItemDTO;
import com.example.ecommerce.entity.Order;
import com.example.ecommerce.entity.OrderItem;
import com.example.ecommerce.entity.Product;
import com.example.ecommerce.repositories.OrderItemRepository;
import com.example.ecommerce.repositories.OrderRepository;
import com.example.ecommerce.repositories.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final ProductRepository productRepository;

    public OrderService(OrderRepository orderRepository,
                        OrderItemRepository orderItemRepository,
                        ProductRepository productRepository) {
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.productRepository = productRepository;
    }

    @Transactional // single brand shopping
    public Order createOrder(String tenant, String username, List<CreateOrderItemDTO> itemsDto) {
        Order order = new Order();
        order.setUsername(username);
        order.setTenant(tenant);

        int totalQty = 0;
        double totalAmount = 0.0;
        List<OrderItem> items = new ArrayList<>();

        for (CreateOrderItemDTO dto : itemsDto) {
            Product product = productRepository.findById(dto.getProductId())
                    .orElseThrow(() -> new RuntimeException("Product not found"));

            if (!product.getTenant().getName().equals(tenant)) {
                throw new RuntimeException("Product does not belong to tenant " + tenant);
            }

            if (dto.getQuantity() > product.getQuantity()) {
                throw new RuntimeException("Insufficient quantity for product: " + product.getName());
            }

            // Deduct product quantity
            product.setQuantity(product.getQuantity() - dto.getQuantity());
            productRepository.save(product);

            // Create OrderItem
            OrderItem item = new OrderItem();
            item.setProductId(product.getId());
            item.setQuantity(dto.getQuantity());
            item.setPrice(product.getPrice() * dto.getQuantity());
            item.setOrder(order);

            items.add(item);

            totalQty += dto.getQuantity();
            totalAmount += item.getPrice();
        }

        order.setTotalQuantity(totalQty);
        order.setTotalAmount(totalAmount);
        order.setItems(items);

        return orderRepository.save(order);
    }

    public List<Order> getOrdersByTenantAndUsername(String tenant, String username) {
        return orderRepository.findByUsername(username).stream()
                .filter(order -> order.getItems().stream()
                        .allMatch(item -> item.getProductId() != null))
                .collect(Collectors.toList());
    }

    @Transactional // multi brand shopping
    public Order createGlobalOrder(String username, List<CreateOrderItemDTO> itemsDto) {
        Order order = new Order();
        order.setUsername(username);

        int totalQty = 0;
        double totalAmount = 0.0;
        List<OrderItem> items = new ArrayList<>();

        for (CreateOrderItemDTO dto : itemsDto) {
            Product product = productRepository.findById(dto.getProductId())
                    .orElseThrow(() -> new RuntimeException("Product not found"));

            if (dto.getQuantity() > product.getQuantity()) {
                throw new RuntimeException("Insufficient quantity for product: " + product.getName());
            }

            product.setQuantity(product.getQuantity() - dto.getQuantity());
            productRepository.save(product);

            OrderItem item = new OrderItem();
            item.setProductId(product.getId());
            item.setQuantity(dto.getQuantity());
            item.setPrice(product.getPrice() * dto.getQuantity());
            item.setOrder(order);

            items.add(item);
            totalQty += dto.getQuantity();
            totalAmount += item.getPrice();
        }

        order.setTotalQuantity(totalQty);
        order.setTotalAmount(totalAmount);
        order.setItems(items);

        return orderRepository.save(order);
    }

    public Page<OrderDTO> getUserOrdersGlobal(String username, PageRequest pageRequest) {
        Page<Order> orders = orderRepository.findByUsername(username, pageRequest);
        return orders.map(this::convertToDTO);
    }

    public Page<OrderDTO> getUserOrdersByTenant(String tenant, String username, PageRequest pageRequest) {
        Page<Order> orders = orderRepository.findByUsernameAndTenant(username, tenant, pageRequest);
        return orders.map(this::convertToDTO);
    }

    public OrderDTO convertToDTO(Order order) {
        OrderDTO dto = new OrderDTO();
        dto.setId(order.getId());
        dto.setOrderId("ORD-" + String.format("%06d", order.getId()));
        dto.setUsername(order.getUsername());
        dto.setTenant(order.getTenant());
        dto.setTotalQuantity(order.getTotalQuantity());
        dto.setTotalAmount(order.getTotalAmount());
        dto.setStatus(order.getStatus() != null ? order.getStatus().toString() : "PROCESSING");
        dto.setCreatedAt(order.getCreatedAt());
        dto.setUpdatedAt(order.getUpdatedAt());
        dto.setDate(order.getCreatedAt() != null ? order.getCreatedAt().toLocalDate().toString() : null);

        List<OrderItemDTO> itemDTOs = order.getItems().stream().map(item -> {
            OrderItemDTO i = new OrderItemDTO();
            i.setProductId(item.getProductId());
            i.setQuantity(item.getQuantity());
            i.setPrice(item.getPrice());
            
            // Get product name
            if (item.getProductId() != null) {
                productRepository.findById(item.getProductId())
                    .ifPresent(product -> i.setProductName(product.getName()));
            }
            
            return i;
        }).collect(Collectors.toList());

        dto.setItems(itemDTOs);
        return dto;
    }
}

































//package com.example.ecommerce.service;
//
//import com.example.ecommerce.entity.Order;
//import com.example.ecommerce.entity.OrderItem;
//import com.example.ecommerce.entity.Product;
//import com.example.ecommerce.repositories.OrderItemRepository;
//import com.example.ecommerce.repositories.OrderRepository;
//import com.example.ecommerce.repositories.ProductRepository;
//import org.springframework.stereotype.Service;
//import org.springframework.transaction.annotation.Transactional;
//
//import java.util.List;
//import java.util.stream.Collectors;
//
//@Service
//public class OrderService {
//
//    private final OrderRepository orderRepository;
//    private final OrderItemRepository orderItemRepository;
//    private final ProductRepository productRepository;
//
//    public OrderService(OrderRepository orderRepository,
//                        OrderItemRepository orderItemRepository,
//                        ProductRepository productRepository) {
//        this.orderRepository = orderRepository;
//        this.orderItemRepository = orderItemRepository;
//        this.productRepository = productRepository;
//    }
//
//    @Transactional
//    public Order createOrder(String tenant, String username, List<OrderItem> items) {
//        Order order = new Order();
//        order.setUsername(username);
//
//        int totalQty = 0;
//        double totalAmount = 0.0;
//
//        for (OrderItem item : items) {
//            Product product = productRepository.findById(item.getProductId())
//                    .orElseThrow(() -> new RuntimeException("Product not found"));
//
//            // Validate product belongs to tenant
//            if (!product.getTenant().getName().equals(tenant)) {
//                throw new RuntimeException("Product does not belong to tenant " + tenant);
//            }
//
//            if (item.getQuantity() > product.getQuantity()) {
//                throw new RuntimeException("Insufficient quantity for product: " + product.getName());
//            }
//
//            // Deduct product quantity
//            product.setQuantity(product.getQuantity() - item.getQuantity());
//            productRepository.save(product);
//
//            // Set item details
//            item.setPrice(product.getPrice() * item.getQuantity());
//            item.setOrder(order);
//
//            totalQty += item.getQuantity();
//            totalAmount += item.getPrice();
//        }
//
//        order.setTotalQuantity(totalQty);
//        order.setTotalAmount(totalAmount);
//        order.setItems(items);
//
//        return orderRepository.save(order);
//    }
//
//    // Retrieve orders for a username and tenant
//    public List<Order> getOrdersByTenantAndUsername(String tenant, String username) {
//        return orderRepository.findByUsername(username).stream()
//                .filter(order -> order.getItems().stream()
//                        .allMatch(item -> item.getProduct().getTenant().getName().equals(tenant)))
//                .collect(Collectors.toList());
//    }
//
//}
