
package com.shopease.shopease_backend.controller;

import java.util.Map;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @GetMapping("/profile")
    public Map<String, String> getProfile(
            Authentication authentication) {

        return Map.of(
                "message", "Admin authentication successful",
                "username", authentication.getName()
        );
    }
}
