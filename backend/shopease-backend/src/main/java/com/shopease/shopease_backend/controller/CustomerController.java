
package com.shopease.shopease_backend.controller;

import java.util.Map;
import com.shopease.shopease_backend.service.JwtService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.shopease.shopease_backend.entity.Customer;
import com.shopease.shopease_backend.service.CustomerService;

@RestController
@RequestMapping("/api/customers")
public class CustomerController {

    private final CustomerService customerService;
    private final JwtService jwtService;

    public CustomerController(
            CustomerService customerService,
            JwtService jwtService) {
        this.customerService = customerService;
        this.jwtService = jwtService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> registerCustomer(
            @RequestBody Map<String, String> request) {

        try {
            String name = request.get("name");
            String email = request.get("email");
            String password = request.get("password");

            if (name == null || name.isBlank()
                    || email == null || email.isBlank()
                    || password == null || password.isBlank()) {
                return ResponseEntity.badRequest()
                        .body(Map.of("message",
                                "Name, email, and password are required"));
            }

            if (password.length() < 8) {
                return ResponseEntity.badRequest()
                        .body(Map.of("message",
                                "Password must be at least 8 characters"));
            }

            Customer customer = customerService.registerCustomer(
                    name.trim(), email.trim().toLowerCase(), password);

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(Map.of(
                            "message", "Registration successful",
                            "customerId", customer.getId(),
                            "name", customer.getName(),
                            "email", customer.getEmail()));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", e.getMessage()));
        }
    }
    
    @PostMapping("/login")
    public ResponseEntity<?> loginCustomer(
            @RequestBody Map<String, String> request) {

        String email = request.get("email");
        String password = request.get("password");

        if (email == null || email.isBlank()
                || password == null || password.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Email and password are required"));
        }

        try {
            Customer customer = customerService.loginCustomer(
                    email.trim().toLowerCase(), password);
            String token = jwtService.generateToken(
                    customer.getId(), customer.getEmail());
            
            return ResponseEntity.ok(Map.of(
                    "message", "Login successful",
                    "customerId", customer.getId(),
                    "name", customer.getName(),
                    "email", customer.getEmail(),
                    "token",token));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Invalid email or password"));
        }
    }
}
