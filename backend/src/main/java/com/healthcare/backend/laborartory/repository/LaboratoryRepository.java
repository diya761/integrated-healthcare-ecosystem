package com.healthcare.backend.laborartory.repository;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.laborartory.entity.Laboratory;

public interface LaboratoryRepository extends JpaRepository<Laboratory, UUID>{

    Optional<Laboratory> findByName(String name);
    
    Optional<Laboratory> findByNameAndHospital(String name, Hospital hospital);
}
