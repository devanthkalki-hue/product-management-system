
package com.example.productmgmt.service;

import com.example.productmgmt.dto.ProductDTO;

import java.math.BigDecimal;
import java.util.List;

public interface ProductService {

    Long getNextProductId();

    ProductDTO addProduct(ProductDTO dto);

    List<ProductDTO> getAllProducts();

    ProductDTO getProductById(Integer productId);

    ProductDTO updateProduct(Integer productId, ProductDTO dto);

    void deleteProduct(Integer productId);

    List<ProductDTO> getByMinPrice(BigDecimal minPrice);

    List<ProductDTO> getByCategory(String category);

    List<ProductDTO> getTopStock(int limit);

    List<ProductDTO> getLowStock(Integer threshold);
}
