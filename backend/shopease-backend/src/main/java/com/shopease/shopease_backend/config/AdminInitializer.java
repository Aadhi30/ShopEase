
package com.shopease.shopease_backend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.shopease.shopease_backend.entity.Admin;
import com.shopease.shopease_backend.repository.AdminRepository;

import org.springframework.security.crypto.password.PasswordEncoder;

@Component
public class AdminInitializer implements CommandLineRunner {

    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${shopease.admin.username:}")
    private String username;

    @Value("${shopease.admin.password:}")
    private String password;

    public AdminInitializer(
            AdminRepository adminRepository,
            PasswordEncoder passwordEncoder) {
        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {

        if (username.isBlank() || password.isBlank()) {
            System.out.println(
                "Admin initialization skipped: credentials not configured.");
            return;
        }

        if (adminRepository.existsByUsername(username)) {
            System.out.println("Admin account already exists.");
            return;
        }

        Admin admin = new Admin();
        admin.setUsername(username);
        admin.setPassword(passwordEncoder.encode(password));

        adminRepository.save(admin);

        System.out.println("Initial admin account created.");
    }
}
