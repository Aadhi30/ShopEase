package com.shopease.shopease_backend.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class OrderSummaryResponse {

    private Long id;
    private BigDecimal totalAmount;
    private String status;
    private LocalDateTime orderDate;

    public OrderSummaryResponse(
            Long id,
            BigDecimal totalAmount,
            String status,
            LocalDateTime orderDate) {
        this.id = id;
        this.totalAmount = totalAmount;
        this.status = status;
        this.orderDate = orderDate;
    }

    public Long getId() {
        return id;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public String getStatus() {
        return status;
    }

    public LocalDateTime getOrderDate() {
        return orderDate;
    }
}