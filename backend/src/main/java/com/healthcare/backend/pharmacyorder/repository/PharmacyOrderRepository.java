package com.healthcare.backend.pharmacyorder.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.backend.pharmacyorder.entity.PharmacyOrder;
import java.util.List;
import com.healthcare.backend.pharmacy.entity.Pharmacy;


public interface PharmacyOrderRepository extends JpaRepository<PharmacyOrder, UUID>{

    List<PharmacyOrder> findByPharmacy(Pharmacy pharmacy);
}
