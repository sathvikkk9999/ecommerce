package com.example.ecommerce.repositories;

import com.example.ecommerce.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByUsername(String username);
    Page<Order> findByUsername(String username, PageRequest pageRequest);
    Page<Order> findByUsernameAndTenant(String username, String tenant, PageRequest pageRequest);
    List<Order> findByUsernameAndTenant(String username, String tenant);
}
