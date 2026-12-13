
package com.shopease.shopease_backend.controller;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.shopease.shopease_backend.dto.ContactRequest;
import com.shopease.shopease_backend.entity.ContactMessage;
import com.shopease.shopease_backend.service.ContactService;

import java.util.Map;

@RestController
@RequestMapping("/api/contact")
public class ContactController {

    private final ContactService contactService;

    public ContactController(ContactService contactService) {
        this.contactService = contactService;
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> submitContact(
            @Valid @RequestBody ContactRequest request) {

        ContactMessage saved =
                contactService.saveMessage(request);

        Map<String, Object> response = Map.of(
                "message", "Your message has been submitted successfully.",
                "id", saved.getId(),
                "createdAt", saved.getCreatedAt()
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(response);
    }
    
}
