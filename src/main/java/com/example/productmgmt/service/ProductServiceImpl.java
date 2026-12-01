
package com.example.productmgmt.service;

import com.example.productmgmt.dto.ProductDTO;
import com.example.productmgmt.entity.Product;
import com.example.productmgmt.exception.InvalidRequestException;
import com.example.productmgmt.exception.ResourceNotFoundException;
import com.example.productmgmt.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@Transactional
public class ProductServiceImpl implements ProductService {

    private static final int MAX_TOP_LIMIT = 100;

    private final ProductRepository repository;
    private final int lowStockThreshold;

    public ProductServiceImpl(
            ProductRepository repository,
            @Value("${app.low-stock-threshold:10}") int lowStockThreshold) {

        this.repository = repository;
        this.lowStockThreshold = lowStockThreshold;
    }

    @Override
    @Transactional(readOnly = true)
    public Long getNextProductId() {

        Long id = repository.findNextProductId();

        if (id == null) {
            throw new IllegalStateException(
                "Next product ID unavailable"
            );
        }

        return id;
    }

    @Override
    public ProductDTO addProduct(ProductDTO dto) {

        validate(dto);

        Product saved = repository.save(
            toEntity(new Product(), dto)
        );

        return toDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProductDTO> getAllProducts() {

        return repository.findAll()
                .stream()
                .map(this::toDto)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public ProductDTO getProductById(Integer productId) {

        return toDto(findOrThrow(productId));
    }

    @Override
    public ProductDTO updateProduct(
            Integer productId, ProductDTO dto) {

        validate(dto);

        Product existing = findOrThrow(productId);

        return toDto(
            repository.save(toEntity(existing, dto))
        );
    }

    @Override
    public void deleteProduct(Integer productId) {

        repository.delete(findOrThrow(productId));
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProductDTO> getByMinPrice(BigDecimal minPrice) {

        if (minPrice == null ||
                minPrice.compareTo(BigDecimal.ZERO) < 0) {

            throw new InvalidRequestException(
                "minPrice must be 0 or more"
            );
        }

        return repository.findByPriceGreaterThanEqual(minPrice)
                .stream()
                .map(this::toDto)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProductDTO> getByCategory(String category) {

        if (category == null || category.isBlank()) {

            throw new InvalidRequestException(
                "category must not be blank"
            );
        }

        return repository.findByCategoryIgnoreCase(category.trim())
                .stream()
                .map(this::toDto)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProductDTO> getTopStock(int limit) {

        if (limit < 1 || limit > MAX_TOP_LIMIT) {

            throw new InvalidRequestException(
                "limit must be between 1 and " + MAX_TOP_LIMIT
            );
        }

        return repository
                .findTopNByOrderByQuantityDesc(
                    PageRequest.of(0, limit)
                )
                .stream()
                .map(this::toDto)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProductDTO> getLowStock(Integer threshold) {

        int t = threshold == null
                ? lowStockThreshold
                : threshold;

        if (t < 1) {

            throw new InvalidRequestException(
                "threshold must be 1 or more"
            );
        }

        return repository
                .findByQuantityLessThanOrderByQuantityAsc(t)
                .stream()
                .map(this::toDto)
                .toList();
    }

    private Product findOrThrow(Integer id) {

        return repository.findById(id)
                .orElseThrow(() ->
                    new ResourceNotFoundException(
                        "Product not found with id " + id
                    )
                );
    }

    private void validate(ProductDTO dto) {

        if (dto.getProductName() == null ||
                dto.getProductName().isBlank()) {

            throw new InvalidRequestException(
                "Product name must not be blank"
            );
        }

        if (dto.getCategory() == null ||
                dto.getCategory().isBlank()) {

            throw new InvalidRequestException(
                "Category must not be blank"
            );
        }

        if (dto.getPrice() == null ||
                dto.getPrice().compareTo(BigDecimal.ZERO) <= 0) {

            throw new InvalidRequestException(
                "Price must be greater than 0.00"
            );
        }

        if (dto.getQuantity() == null ||
                dto.getQuantity() < 0) {

            throw new InvalidRequestException(
                "Quantity must be 0 or more"
            );
        }
    }

    private Product toEntity(Product entity, ProductDTO dto) {

        entity.setProductName(dto.getProductName().trim());
        entity.setCategory(dto.getCategory().trim());
        entity.setPrice(dto.getPrice());
        entity.setQuantity(dto.getQuantity());

        return entity;
    }

    private ProductDTO toDto(Product p) {

        ProductDTO dto = new ProductDTO();

        dto.setProductId(p.getProductId());
        dto.setProductName(p.getProductName());
        dto.setCategory(p.getCategory());
        dto.setPrice(p.getPrice());
        dto.setQuantity(p.getQuantity());

        dto.setLowStock(
            p.getQuantity() != null &&
            p.getQuantity() < lowStockThreshold
        );

        return dto;
    }
}
