
package com.example.productmgmt.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.Locale;

@Entity
@Table(name = "Products")
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ProductID")
    private Integer productId;

    @NotBlank(message = "Product name must not be blank")
    @Size(max = 100, message = "Product name must be at most 100 characters")
    @Column(name = "ProductName", nullable = false, length = 100)
    private String productName;

    @NotBlank(message = "Category must not be blank")
    @Size(max = 50, message = "Category must be at most 50 characters")
    @Column(name = "Category", nullable = false, length = 50)
    private String category;

    @NotNull(message = "Price is required")
    @DecimalMin(value = "0.00", inclusive = false,
            message = "Price must be greater than 0.00")
    @Column(name = "Price", nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @NotNull(message = "Quantity is required")
    @Min(value = 0, message = "Quantity must be 0 or more")
    @Column(name = "Quantity", nullable = false)
    private Integer quantity;

    public Product() {
    }

    public Product(String productName, String category,
                   BigDecimal price, Integer quantity) {

        this.productName = toTitleCase(productName);
        this.category = toTitleCase(category);
        this.price = price;
        this.quantity = quantity;
    }

    // Convert the first letter of every word to uppercase
    private String toTitleCase(String value) {

        if (value == null) {
            return null;
        }

        StringBuilder result = new StringBuilder();
        boolean capitalize = true;

        for (char ch : value.trim()
                .toLowerCase(Locale.ROOT).toCharArray()) {

            if (Character.isWhitespace(ch)) {
                result.append(ch);
                capitalize = true;
            } else {
                result.append(capitalize
                        ? Character.toUpperCase(ch) : ch);

                capitalize = false;
            }
        }

        return result.toString();
    }

    @PrePersist
    @PreUpdate
    public void formatProductDetails() {
        this.productName = toTitleCase(this.productName);
        this.category = toTitleCase(this.category);
    }

    public Integer getProductId() {
        return productId;
    }

    public void setProductId(Integer productId) {
        this.productId = productId;
    }

    public String getProductName() {
        return productName;
    }

    public void setProductName(String productName) {
        this.productName = toTitleCase(productName);
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = toTitleCase(category);
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }
}
