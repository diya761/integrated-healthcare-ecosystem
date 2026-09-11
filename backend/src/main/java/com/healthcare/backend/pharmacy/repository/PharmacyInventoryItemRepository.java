package com.healthcare.backend.pharmacy.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.backend.pharmacy.entity.PharmacyInventoryItem;

public interface PharmacyInventoryItemRepository extends JpaRepository<PharmacyInventoryItem, UUID>{

}
