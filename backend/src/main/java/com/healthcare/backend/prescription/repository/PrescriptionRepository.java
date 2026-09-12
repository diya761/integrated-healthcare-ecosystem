package com.healthcare.backend.prescription.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.backend.prescription.entity.Prescription;

public interface PrescriptionRepository extends JpaRepository<Prescription, UUID>{

}
