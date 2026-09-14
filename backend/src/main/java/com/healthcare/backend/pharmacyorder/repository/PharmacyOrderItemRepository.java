package com.healthcare.backend.pharmacyorder.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.backend.pharmacyorder.entity.PharmacyOrderItem;

public interface PharmacyOrderItemRepository extends JpaRepository<PharmacyOrderItem, UUID> {

}
