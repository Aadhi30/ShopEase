
package com.shopease.shopease_backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.shopease.shopease_backend.entity.CartItem;

public interface CartItemRepository
        extends JpaRepository<CartItem, Long> {

    List<CartItem> findByCartId(String cartId);

    Optional<CartItem> findByCartIdAndProductId(
            String cartId, Long productId);

    Optional<CartItem> findByIdAndCartId(
            Long id, String cartId);
}
