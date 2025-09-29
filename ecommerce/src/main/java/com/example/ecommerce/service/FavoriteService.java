package com.example.ecommerce.service;

import com.example.ecommerce.entity.FavoriteProduct;
import com.example.ecommerce.entity.Product;
import com.example.ecommerce.entity.User;
import com.example.ecommerce.repositories.FavoriteProductRepository;
import com.example.ecommerce.repositories.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FavoriteService {

    private final FavoriteProductRepository favoriteProductRepository;
    private final ProductRepository productRepository;
    private final UserService userService;

    @Transactional
    public void addToFavorites(String username, Long productId) {
        User user = userService.createOrGetUser(username);
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        if (!favoriteProductRepository.existsByUser_UsernameAndProduct_Id(username, productId)) {
            FavoriteProduct favorite = new FavoriteProduct();
            favorite.setUser(user);
            favorite.setProduct(product);
            favoriteProductRepository.save(favorite);
        }
    }

    @Transactional
    public void removeFromFavorites(String username, Long productId) {
        favoriteProductRepository.deleteByUser_UsernameAndProduct_Id(username, productId);
    }

    public List<Product> getFavoriteProducts(String username) {
        return favoriteProductRepository.findByUser_Username(username)
                .stream()
                .map(FavoriteProduct::getProduct)
                .collect(Collectors.toList());
    }

    public boolean isFavorite(String username, Long productId) {
        return favoriteProductRepository.existsByUser_UsernameAndProduct_Id(username, productId);
    }
}