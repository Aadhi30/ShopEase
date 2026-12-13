package com.shopease.shopease_backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class CheckoutRequest {

    @NotBlank(message = "Cart ID is required")
    @Size(max = 100, message = "Cart ID must not exceed 100 characters")
    private String cartId;

    public CheckoutRequest() {
    }

    public String getCartId() {
        return cartId;
    }

    public void setCartId(String cartId) {
        this.cartId = cartId;
    }
}
