package com.shopease.shopease_backend.controller;

import com.shopease.shopease_backend.dto.CheckoutRequest;
import com.shopease.shopease_backend.entity.CustomerOrder;
import com.shopease.shopease_backend.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import com.shopease.shopease_backend.dto.OrderItemResponse;

import java.util.List;
import java.security.Principal;

import com.shopease.shopease_backend.dto.OrderSummaryResponse;


@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;
    

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping("/checkout")
    @ResponseStatus(HttpStatus.CREATED)
    public CustomerOrder checkout(
            @Valid @RequestBody CheckoutRequest request,
            Principal principal) {
        return orderService.checkout(principal.getName(), request);
    }

    @GetMapping
    public List<CustomerOrder> getAllOrders() {
        return orderService.getAllOrders();
    }

    @GetMapping("/{id}")
    public CustomerOrder getOrderById(@PathVariable Long id) {
        return orderService.getOrderById(id);
    }
    @GetMapping("/{id}/items")
    public List<OrderItemResponse> getOrderItems(
            @PathVariable Long id,
            Principal principal) {

        return orderService.getOrderItemsForCustomer(
                id, principal.getName());
    }
    @GetMapping("/{id}/summary")
    public OrderSummaryResponse getOrderSummary(
            @PathVariable Long id,
            Principal principal) {

        return orderService.getOrderSummaryForCustomer(
                id, principal.getName());
    }
    @PatchMapping("/{id}/status")
    public CustomerOrder updateOrderStatus(
            @PathVariable Long id,
            @RequestBody java.util.Map<String, String> request) {

        return orderService.updateOrderStatus(
                id,
                request.get("status"));
    }
}
