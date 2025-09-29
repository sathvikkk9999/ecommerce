package com.example.ecommerce.config;

import com.example.ecommerce.entity.Product;
import com.example.ecommerce.entity.Tenant;
import com.example.ecommerce.repositories.ProductRepository;
import com.example.ecommerce.repositories.TenantRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import jakarta.annotation.PostConstruct;

@Component
@RequiredArgsConstructor
public class DataInitializer {

    private final TenantRepository tenantRepository;
    private final ProductRepository productRepository;

    @PostConstruct
    public void initializeData() {
        if (tenantRepository.count() == 0) {
            initializeTenants();
        }
    }

    private void initializeTenants() {
        Tenant nike = createTenant("nike", "Nike", "Just Do It - Leading sports brand");
        Tenant adidas = createTenant("adidas", "Adidas", "Impossible is Nothing - Sports and lifestyle");
        Tenant samsung = createTenant("samsung", "Samsung", "Inspire the World, Create the Future - Electronics");
        Tenant apple = createTenant("apple", "Apple", "Think Different - Premium technology products");
        Tenant sony = createTenant("sony", "Sony", "Be Moved - Entertainment and electronics");

        createProduct("Air Max 270", "Premium running shoes with Air Max technology", "https://example.com/airmax270.jpg", "Sports", 10789.0, 50, nike);
        createProduct("Dri-FIT T-Shirt", "Moisture-wicking athletic t-shirt", "https://example.com/drifit.jpg", "Sports", 2489.0, 100, nike);
        createProduct("Nike Shorts", "Comfortable athletic shorts", "https://example.com/shorts.jpg", "Sports", 3319.0, 75, nike);
        createProduct("Air Jordan 1", "Classic basketball sneakers", "https://example.com/jordan1.jpg", "Sports", 14109.0, 30, nike);
        createProduct("Nike Hoodie", "Warm fleece hoodie", "https://example.com/hoodie.jpg", "Sports", 4979.0, 60, nike);
        createProduct("Running Socks", "Cushioned running socks", "https://example.com/socks.jpg", "Sports", 1244.0, 120, nike);
        createProduct("Nike Cap", "Adjustable sports cap", "https://example.com/cap.jpg", "Sports", 2074.0, 80, nike);
        createProduct("Training Gloves", "Workout training gloves", "https://example.com/gloves.jpg", "Sports", 1659.0, 40, nike);
        createProduct("Nike Backpack", "Sports backpack", "https://example.com/backpack.jpg", "Sports", 4149.0, 35, nike);
        createProduct("Water Bottle", "Insulated water bottle", "https://example.com/bottle.jpg", "Sports", 1908.0, 90, nike);

        createProduct("Ultraboost 22", "Energy-returning running shoes", "https://example.com/ultraboost.jpg", "Sports", 11619.0, 45, adidas);
        createProduct("3-Stripes Track Jacket", "Classic Adidas track jacket", "https://example.com/trackjacket.jpg", "Sports", 5809.0, 55, adidas);
        createProduct("Stan Smith", "Iconic white sneakers", "https://example.com/stansmith.jpg", "Sports", 7469.0, 70, adidas);
        createProduct("Adidas Leggings", "High-performance leggings", "https://example.com/leggings.jpg", "Sports", 3734.0, 65, adidas);
        createProduct("Soccer Ball", "FIFA approved soccer ball", "https://example.com/soccerball.jpg", "Sports", 2904.0, 25, adidas);
        createProduct("Adidas Slides", "Comfortable slide sandals", "https://example.com/slides.jpg", "Sports", 2489.0, 85, adidas);
        createProduct("Training Shorts", "Lightweight training shorts", "https://example.com/trainshorts.jpg", "Sports", 2738.0, 90, adidas);
        createProduct("Gym Bag", "Spacious gym duffel bag", "https://example.com/gymbag.jpg", "Sports", 3319.0, 40, adidas);
        createProduct("Running Tights", "Compression running tights", "https://example.com/tights.jpg", "Sports", 4564.0, 50, adidas);
        createProduct("Adidas Watch", "Sports digital watch", "https://example.com/watch.jpg", "Sports", 6639.0, 20, adidas);

        createProduct("Galaxy S23", "Latest flagship smartphone", "https://example.com/galaxys23.jpg", "Electronics", 66399.0, 30, samsung);
        createProduct("Galaxy Tab S8", "Premium Android tablet", "https://example.com/tabs8.jpg", "Electronics", 53949.0, 25, samsung);
        createProduct("Galaxy Buds Pro", "Wireless noise-canceling earbuds", "https://example.com/buds.jpg", "Electronics", 16599.0, 60, samsung);
        createProduct("55\" QLED TV", "4K Smart QLED television", "https://example.com/qledtv.jpg", "Electronics", 107899.0, 15, samsung);
        createProduct("Galaxy Watch 5", "Advanced smartwatch", "https://example.com/watch5.jpg", "Electronics", 23239.0, 40, samsung);
        createProduct("Wireless Charger", "Fast wireless charging pad", "https://example.com/charger.jpg", "Electronics", 4149.0, 80, samsung);
        createProduct("Galaxy Book Pro", "Lightweight laptop", "https://example.com/bookpro.jpg", "Electronics", 91299.0, 20, samsung);
        createProduct("Portable SSD", "1TB external SSD", "https://example.com/ssd.jpg", "Electronics", 12449.0, 35, samsung);
        createProduct("Smart Monitor", "32\" Smart Monitor", "https://example.com/monitor.jpg", "Electronics", 33199.0, 25, samsung);
        createProduct("Memory Card", "128GB microSD card", "https://example.com/memcard.jpg", "Electronics", 2489.0, 100, samsung);

        createProduct("iPhone 14 Pro", "Pro camera system smartphone", "https://example.com/iphone14.jpg", "Electronics", 82999.0, 40, apple);
        createProduct("MacBook Air M2", "Thin and light laptop", "https://example.com/macbookair.jpg", "Electronics", 99599.0, 20, apple);
        createProduct("AirPods Pro", "Active noise cancellation", "https://example.com/airpods.jpg", "Electronics", 20749.0, 55, apple);
        createProduct("iPad Pro", "12.9-inch tablet", "https://example.com/ipadpro.jpg", "Electronics", 91299.0, 25, apple);
        createProduct("Apple Watch Series 8", "Advanced health features", "https://example.com/applewatch.jpg", "Electronics", 33199.0, 35, apple);
        createProduct("Magic Keyboard", "Wireless keyboard", "https://example.com/keyboard.jpg", "Electronics", 8299.0, 45, apple);
        createProduct("Magic Mouse", "Multi-touch mouse", "https://example.com/mouse.jpg", "Electronics", 6639.0, 50, apple);
        createProduct("AirTag", "Item tracker", "https://example.com/airtag.jpg", "Electronics", 2489.0, 80, apple);
        createProduct("iPhone Case", "Silicone phone case", "https://example.com/case.jpg", "Electronics", 4149.0, 70, apple);
        createProduct("Lightning Cable", "USB-C to Lightning cable", "https://example.com/cable.jpg", "Electronics", 1659.0, 90, apple);

        createProduct("PlayStation 5", "Next-gen gaming console", "https://example.com/ps5.jpg", "Electronics", 41499.0, 15, sony);
        createProduct("WH-1000XM4", "Noise-canceling headphones", "https://example.com/headphones.jpg", "Electronics", 29059.0, 30, sony);
        createProduct("Alpha A7 IV", "Full-frame mirrorless camera", "https://example.com/camera.jpg", "Electronics", 207499.0, 10, sony);
        createProduct("Bravia XR TV", "65\" 4K OLED TV", "https://example.com/bravia.jpg", "Electronics", 149399.0, 12, sony);
        createProduct("DualSense Controller", "PS5 wireless controller", "https://example.com/controller.jpg", "Electronics", 5809.0, 40, sony);
        createProduct("WF-1000XM4", "True wireless earbuds", "https://example.com/earbuds.jpg", "Electronics", 23239.0, 35, sony);
        createProduct("Portable Speaker", "Bluetooth wireless speaker", "https://example.com/speaker.jpg", "Electronics", 10789.0, 45, sony);
        createProduct("Memory Stick", "64GB storage card", "https://example.com/memstick.jpg", "Electronics", 3319.0, 60, sony);
        createProduct("Gaming Headset", "3D audio gaming headset", "https://example.com/gameheadset.jpg", "Electronics", 8299.0, 25, sony);
        createProduct("Action Camera", "4K action camera", "https://example.com/actioncam.jpg", "Electronics", 33199.0, 20, sony);
    }

    private Tenant createTenant(String name, String displayName, String description) {
        Tenant tenant = new Tenant();
        tenant.setName(name);
        tenant.setDisplayName(displayName);
        tenant.setDescription(description);
        tenant.setAdminUsername(null); // No admin user for demo tenants
        return tenantRepository.save(tenant);
    }

    private void createProduct(String name, String description, String image, String category, Double price, Integer quantity, Tenant tenant) {
        Product product = new Product();
        product.setName(name);
        product.setDescription(description);
        product.setImage(image);
        product.setCategory(category);
        product.setPrice(price);
        product.setQuantity(quantity);
        product.setTenant(tenant);
        productRepository.save(product);
    }
}