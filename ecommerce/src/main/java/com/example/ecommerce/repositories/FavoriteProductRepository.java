package com.example.ecommerce.repositories;

import com.example.ecommerce.entity.FavoriteProduct;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FavoriteProductRepository extends JpaRepository<FavoriteProduct, Long> {
    List<FavoriteProduct> findByUser_Username(String username);
    Optional<FavoriteProduct> findByUser_UsernameAndProduct_Id(String username, Long productId);
    void deleteByUser_UsernameAndProduct_Id(String username, Long productId);
    boolean existsByUser_UsernameAndProduct_Id(String username, Long productId);
}