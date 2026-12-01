
package com.example.productmgmt.controller;

import com.example.productmgmt.dto.ProductDTO;
import com.example.productmgmt.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/v1/products")
public class ProductController {

    private final ProductService service;

    public ProductController(ProductService service) {
        this.service = service;
    }

    // Get next auto-increment product ID

    @GetMapping("/next-id")
    public ResponseEntity<Long> nextId() {

        return ResponseEntity.ok()
                .header("Cache-Control", "no-store")
                .body(service.getNextProductId());
    }

    // Add product

    @PostMapping
    public ResponseEntity<ProductDTO> add(
            @Valid @RequestBody ProductDTO dto) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.addProduct(dto));
    }

    // Display all products

    @GetMapping
    public ResponseEntity<List<ProductDTO>> display() {

        return ResponseEntity.ok(
            service.getAllProducts()
        );
    }

    // Get product by ID

    @GetMapping("/{productId}")
    public ResponseEntity<ProductDTO> getById(
            @PathVariable Integer productId) {

        return ResponseEntity.ok(
            service.getProductById(productId)
        );
    }

    // Update product

    @PutMapping("/{productId}")
    public ResponseEntity<ProductDTO> update(
            @PathVariable Integer productId,
            @Valid @RequestBody ProductDTO dto) {

        return ResponseEntity.ok(
            service.updateProduct(productId, dto)
        );
    }

    // Delete product

    @DeleteMapping("/{productId}")
    public ResponseEntity<Void> delete(
            @PathVariable Integer productId) {

        service.deleteProduct(productId);

        return ResponseEntity.noContent().build();
    }

    // Minimum price report

    @GetMapping("/reports/price")
    public ResponseEntity<List<ProductDTO>> reportByPrice(
            @RequestParam BigDecimal minPrice) {

        return ResponseEntity.ok(
            service.getByMinPrice(minPrice)
        );
    }

    // Category report

    @GetMapping("/reports/category")
    public ResponseEntity<List<ProductDTO>> reportByCategory(
            @RequestParam String category) {

        return ResponseEntity.ok(
            service.getByCategory(category)
        );
    }

    // Top stock report

    @GetMapping("/reports/top-stock")
    public ResponseEntity<List<ProductDTO>> reportTopStock(
            @RequestParam(defaultValue = "5") int limit) {

        return ResponseEntity.ok(
            service.getTopStock(limit)
        );
    }

    // Low stock report

    @GetMapping("/reports/low-stock")
    public ResponseEntity<List<ProductDTO>> reportLowStock(
            @RequestParam(required = false) Integer threshold) {

        return ResponseEntity.ok(
            service.getLowStock(threshold)
        );
    }
}
