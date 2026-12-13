
package com.shopease.shopease_backend.controller;

import java.math.BigDecimal;
import java.security.Principal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.shopease.shopease_backend.dto.CartItemRequest;
import com.shopease.shopease_backend.entity.CartItem;
import com.shopease.shopease_backend.service.CartService;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    // Get the logged-in customer's cart
    @GetMapping("/{cartId}")
    public Map<String, Object> getCart(
            @PathVariable String cartId,
            Principal principal) {

        String customerEmail = principal.getName();

        List<CartItem> items = cartService.getCart(customerEmail);

        BigDecimal total = items.stream()
                .map(CartItem::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Object> response = new LinkedHashMap<>();

        response.put(
                "cartId",
                cartService.getCustomerCartId(customerEmail)
        );

        response.put("items", items.stream().map(item -> {
            Map<String, Object> row = new LinkedHashMap<>();

            row.put("id", item.getId());
            row.put("productId", item.getProduct().getId());
            row.put("name", item.getProduct().getName());
            row.put("price", item.getProduct().getPrice());
            row.put("quantity", item.getQuantity());
            row.put("subtotal", item.getSubtotal());

            return row;
        }).toList());

        response.put("total", total);

        return response;
    }

    // Add an item to the logged-in customer's cart
    @PostMapping("/items")
    public ResponseEntity<Map<String, Object>> addItem(
            @Valid @RequestBody CartItemRequest request,
            Principal principal) {

        CartItem item = cartService.addItem(
                principal.getName(), request
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(itemResponse(item));
    }

    // Update quantity in the logged-in customer's cart
    @PutMapping("/{cartId}/items/{itemId}")
    public Map<String, Object> updateQuantity(
            @PathVariable String cartId,
            @PathVariable Long itemId,
            @RequestParam int quantity,
            Principal principal) {

        CartItem item = cartService.updateQuantity(
                principal.getName(), itemId, quantity
        );

        return itemResponse(item);
    }

    // Remove an item from the logged-in customer's cart
    @DeleteMapping("/{cartId}/items/{itemId}")
    public ResponseEntity<Void> removeItem(
            @PathVariable String cartId,
            @PathVariable Long itemId,
            Principal principal) {

        cartService.removeItem(principal.getName(), itemId);

        return ResponseEntity.noContent().build();
    }

    // Clear the logged-in customer's cart
    @DeleteMapping("/{cartId}")
    public ResponseEntity<Void> clearCart(
            @PathVariable String cartId,
            Principal principal) {

        cartService.clearCart(principal.getName());

        return ResponseEntity.noContent().build();
    }

    // Prepare cart item response
    private Map<String, Object> itemResponse(CartItem item) {

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("id", item.getId());
        response.put("cartId", item.getCartId());
        response.put("productId", item.getProduct().getId());
        response.put("name", item.getProduct().getName());
        response.put("price", item.getProduct().getPrice());
        response.put("quantity", item.getQuantity());
        response.put("subtotal", item.getSubtotal());

        return response;
    }
}
