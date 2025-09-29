package com.example.ecommerce.service;

import com.example.ecommerce.entity.Product;
import com.example.ecommerce.entity.Tenant;
import com.example.ecommerce.repositories.ProductRepository;
import com.example.ecommerce.repositories.TenantRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final TenantRepository tenantRepository;

    public Product addProduct(String tenantName, Product product) {
        Tenant tenant = tenantRepository.findByName(tenantName)
                .orElseThrow(() -> new RuntimeException("Tenant not found"));
        product.setTenant(tenant);
        return productRepository.save(product);
    }

    public Product updateProduct(Long productId, Product updatedProduct) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        product.setName(updatedProduct.getName());
        product.setDescription(updatedProduct.getDescription());
        product.setCategory(updatedProduct.getCategory());
        product.setPrice(updatedProduct.getPrice());
        product.setQuantity(updatedProduct.getQuantity());
        return productRepository.save(product);
    }

    public void deleteProduct(Long productId) {
        productRepository.deleteById(productId);
    }

    public List<Product> getProductsByTenant(String tenantName, PageRequest pageRequest) {
        return productRepository.findByTenant_Name(tenantName, pageRequest);
    }

    public Page<Product> getProductsByTenantPage(String tenantName, PageRequest pageRequest) {
        // Verify tenant exists first
        Tenant tenant = tenantRepository.findByName(tenantName)
                .orElseThrow(() -> new RuntimeException("Tenant not found: " + tenantName));
        
        // Use explicit query for proper tenant isolation
        return productRepository.findProductsByTenantName(tenantName, pageRequest);
    }

    public List<Product> getProductsByCategory(String tenant, String category, PageRequest pageRequest) {
        return productRepository.findByTenant_NameAndCategoryIgnoreCase(tenant, category, pageRequest);
    }

    public List<Product> searchProducts(String name) {
        return productRepository.findByNameContainingIgnoreCase(name);
    }

    public List<Product> searchProductsByTenant(String tenant, String name) {
        return productRepository.findByTenant_NameAndNameContainingIgnoreCase(tenant, name);
    }

    // Global shopping methods
    public List<Product> getAllProducts(PageRequest pageRequest) {
        return productRepository.findAll(pageRequest).getContent();
    }

    public List<Product> getProductsByCategory(String category, PageRequest pageRequest) {
        return productRepository.findByCategory(category, pageRequest);
    }

    // Non-paginated versions for complete results
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    public Page<Product> getAllProductsPage(PageRequest pageRequest) {
        return productRepository.findAll(pageRequest);
    }

    public List<Product> getProductsByCategory(String category) {
        return productRepository.findAll().stream()
                .filter(product -> category.equalsIgnoreCase(product.getCategory()))
                .toList();
    }
}
