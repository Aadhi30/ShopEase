package com.shopease.shopease_backend.service;

import com.shopease.shopease_backend.dto.CheckoutRequest;
import com.shopease.shopease_backend.dto.OrderItemResponse;

import com.shopease.shopease_backend.entity.CartItem;
import com.shopease.shopease_backend.entity.Customer;
import com.shopease.shopease_backend.entity.CustomerOrder;
import com.shopease.shopease_backend.entity.OrderItem;
import com.shopease.shopease_backend.entity.Product;

import com.shopease.shopease_backend.repository.CartItemRepository;
import com.shopease.shopease_backend.repository.CustomerOrderRepository;
import com.shopease.shopease_backend.repository.CustomerRepository;
import com.shopease.shopease_backend.repository.OrderItemRepository;
import com.shopease.shopease_backend.repository.ProductRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.Locale;
import com.shopease.shopease_backend.dto.OrderSummaryResponse;


@Service
public class OrderService {

    private final CartItemRepository cartItemRepository;
    private final CustomerOrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final ProductRepository productRepository;
    private final CustomerRepository customerRepository;

    public OrderService(
            CartItemRepository cartItemRepository,
            CustomerOrderRepository orderRepository,
            OrderItemRepository orderItemRepository,
            ProductRepository productRepository,
            CustomerRepository customerRepository) {

        this.cartItemRepository = cartItemRepository;
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.productRepository = productRepository;
        this.customerRepository = customerRepository;
    }

    // CUSTOMER CHECKOUT
    @Transactional
    public CustomerOrder checkout(String customerEmail, CheckoutRequest request) {

        Customer customer = customerRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Customer not found"));

        String cartId = "customer-" + customer.getId();

        List<CartItem> cartItems = cartItemRepository.findByCartId(cartId);

        if (cartItems.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Your cart is empty");
        }

        BigDecimal total = BigDecimal.ZERO;
        List<OrderItem> orderItems = new ArrayList<>();

        for (CartItem cartItem : cartItems) {

            Product product = productRepository.findById(
                    cartItem.getProduct().getId())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND, "Product not found"));

            Integer quantityValue = cartItem.getQuantity();

            if (quantityValue == null || quantityValue < 1
                    || product.getStockQuantity() == null
                    || product.getStockQuantity() < quantityValue) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Insufficient stock for " + product.getName());
            }

            int quantity = quantityValue;

            product.setStockQuantity(
                    product.getStockQuantity() - quantity);

            productRepository.save(product);

            OrderItem item = new OrderItem();
            item.setProduct(product);
            item.setQuantity(quantity);
            item.setUnitPrice(product.getPrice());

            BigDecimal subtotal = product.getPrice()
                    .multiply(BigDecimal.valueOf(quantity));

            item.setSubtotal(subtotal);
            total = total.add(subtotal);

            orderItems.add(item);
        }

        CustomerOrder order = new CustomerOrder();
        order.setCartId(cartId);
        order.setTotalAmount(total);
        order.setStatus("PENDING");

        CustomerOrder savedOrder = orderRepository.save(order);

        for (OrderItem item : orderItems) {
            item.setCustomerOrder(savedOrder);
            orderItemRepository.save(item);
        }

        cartItemRepository.deleteAll(cartItems);

        return savedOrder;
    }
    
    @Transactional(readOnly = true)
    public OrderSummaryResponse getOrderSummaryForCustomer(
            Long orderId, String customerEmail) {

        Customer customer = customerRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Customer not found"));

        String customerCartId = "customer-" + customer.getId();

        CustomerOrder order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Order not found"));

        if (!order.getCartId().equals(customerCartId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot access this order");
        }

        return new OrderSummaryResponse(
                order.getId(),
                order.getTotalAmount(),
                order.getStatus(),
                order.getOrderDate()
        );
    }

    // GET ALL ORDERS
    public List<CustomerOrder> getAllOrders() {
        return orderRepository.findAll();
    }

    // GET ORDER BY ID
    public CustomerOrder getOrderById(Long id) {

        return orderRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Order not found"));
    }

    // GET ORDER PRODUCTS FOR THE LOGGED-IN CUSTOMER
    @Transactional(readOnly = true)
    public List<OrderItemResponse> getOrderItemsForCustomer(
            Long orderId, String customerEmail) {

        Customer customer = customerRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Customer not found"));

        String customerCartId = "customer-" + customer.getId();

        CustomerOrder order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Order not found"));

        if (!order.getCartId().equals(customerCartId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot access this order");
        }

        return orderItemRepository.findByCustomerOrderId(orderId)
                .stream()
                .map(item -> new OrderItemResponse(
                        item.getProduct().getId(),
                        item.getProduct().getName(),
                        item.getQuantity(),
                        item.getUnitPrice(),
                        item.getSubtotal()))
                .toList();
    }

    // UPDATE ORDER STATUS
    @Transactional
    public CustomerOrder updateOrderStatus(Long id, String status) {

        if (status == null || status.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Order status is required");
        }

        String normalizedStatus = status.trim()
                .toUpperCase(Locale.ROOT);

        Set<String> allowedStatuses = Set.of(
                "PENDING",
                "PROCESSING",
                "SHIPPED",
                "DELIVERED",
                "CANCELLED"
        );

        if (!allowedStatuses.contains(normalizedStatus)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid order status");
        }

        CustomerOrder order = orderRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Order not found"));

        order.setStatus(normalizedStatus);

        return orderRepository.save(order);
    }
}