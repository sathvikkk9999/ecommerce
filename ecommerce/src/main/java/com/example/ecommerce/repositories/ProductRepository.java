package com.example.ecommerce.repositories;

import com.example.ecommerce.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByTenant_Name(String tenantName, Pageable pageable);
    Page<Product> findByTenant_NameOrderByIdDesc(String tenantName, Pageable pageable); //pagination find
    List<Product> findByNameContainingIgnoreCase(String name);
    List<Product> findByCategory(String category, Pageable pageable);
    List<Product> findByTenant_NameAndCategoryIgnoreCase(String tenantName, String category, Pageable pageable);
    List<Product> findByTenant_NameAndNameContainingIgnoreCase(String tenantName, String name);
    
    @Query("SELECT p FROM Product p WHERE p.tenant.name = :tenantName ORDER BY p.id DESC")
    Page<Product> findProductsByTenantName(@Param("tenantName") String tenantName, Pageable pageable);
}
