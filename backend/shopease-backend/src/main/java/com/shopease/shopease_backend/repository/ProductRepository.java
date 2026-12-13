
package com.shopease.shopease_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.shopease.shopease_backend.entity.Product;

public interface ProductRepository
        extends JpaRepository<Product, Long> {
}
