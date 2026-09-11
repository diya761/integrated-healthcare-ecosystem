package com.healthcare.backend.pharmacy.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.backend.pharmacy.entity.PharmacyInventory;
import java.util.Optional;

import com.healthcare.backend.pharmacy.entity.Pharmacy;


public interface PharmacyInventoryRepository extends JpaRepository<PharmacyInventory, UUID>{

    Optional<PharmacyInventory> findByPharmacy(Pharmacy pharmacy);
}
