
package com.shopease.shopease_backend.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.shopease.shopease_backend.service.AdminService;

@RestController
@RequestMapping("/api/setup")
public class AdminRegistrationController {

    private final AdminService adminService;

    public AdminRegistrationController(AdminService adminService) {
        this.adminService = adminService;
    }

    @PostMapping("/admin")
    public ResponseEntity<Map<String, String>> createAdmin(
            @RequestBody Map<String, String> request) {

        String username = request.get("username");
        String password = request.get("password");

        if (username == null || username.isBlank()
                || password == null || password.isBlank()) {
            return ResponseEntity.badRequest().body(
                    Map.of("error", "Username and password are required"));
        }

        if (password.length() < 12) {
            return ResponseEntity.badRequest().body(
                    Map.of("error", "Password must contain at least 12 characters"));
        }

        try {
            adminService.createAdmin(username.trim(), password);

            return ResponseEntity.status(HttpStatus.CREATED).body(
                    Map.of("message", "Admin account created successfully"));
        } catch (IllegalArgumentException exception) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(
                    Map.of("error", exception.getMessage()));
        }
    }
}
