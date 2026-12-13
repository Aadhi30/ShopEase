package com.shopease.shopease_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.shopease.shopease_backend.entity.ContactMessage;

public interface ContactMessageRepository
        extends JpaRepository<ContactMessage, Long> {
}
