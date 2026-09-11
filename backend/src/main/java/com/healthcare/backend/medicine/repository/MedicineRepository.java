package com.healthcare.backend.medicine.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.backend.medicine.entity.Medicine;

public interface MedicineRepository extends JpaRepository<Medicine, UUID>{

}
