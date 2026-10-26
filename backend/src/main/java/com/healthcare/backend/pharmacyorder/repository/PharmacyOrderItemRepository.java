package com.healthcare.backend.pharmacyorder.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.backend.pharmacyorder.entity.PharmacyOrderItem;
import java.util.List;
import com.healthcare.backend.pharmacy.entity.Pharmacy;


public interface PharmacyOrderItemRepository extends JpaRepository<PharmacyOrderItem, UUID> {

    List<PharmacyOrderItem> findByPharmacy(Pharmacy pharmacy);
}
