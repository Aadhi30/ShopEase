package com.shopease.shopease_backend.repository;

import com.shopease.shopease_backend.entity.CustomerOrder;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CustomerOrderRepository
        extends JpaRepository<CustomerOrder, Long> {
}
