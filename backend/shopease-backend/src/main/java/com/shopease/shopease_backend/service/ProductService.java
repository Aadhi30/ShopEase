
package com.shopease.shopease_backend.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.shopease.shopease_backend.dto.ProductRequest;
import com.shopease.shopease_backend.entity.Product;
import com.shopease.shopease_backend.repository.ProductRepository;

@Service
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() ->
                    new org.springframework.web.server.ResponseStatusException(
                        org.springframework.http.HttpStatus.NOT_FOUND,
                        "Product not found: " + id
                    ));
    }
    public Product addProduct(ProductRequest request) {
        Product product = new Product();
        copyRequestToProduct(request, product);

        return productRepository.save(product);
    }

    public Product updateProduct(Long id, ProductRequest request) {
        Product product = getProductById(id);
        copyRequestToProduct(request, product);

        return productRepository.save(product);
    }

    public void deleteProduct(Long id) {
        Product product = getProductById(id);
        productRepository.delete(product);
    }

    private void copyRequestToProduct(
            ProductRequest request, Product product) {

        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        product.setCategory(request.getCategory());
        product.setImageUrl(request.getImageUrl());
        product.setStockQuantity(request.getStockQuantity());
    }
}
