package com.healthcare.backend.laboratory.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.laboratory.entity.Laboratory;

public interface LaboratoryRepository extends JpaRepository<Laboratory, UUID>{

    Optional<Laboratory> findByName(String name);
    
    Optional<Laboratory> findByNameAndHospital(String name, Hospital hospital);

    List<Laboratory> findByHospital(Hospital hospital);
    
    Optional<Laboratory> findByIdAndHospital(UUID id, Hospital hospital);

    Optional<Laboratory> findByNameAndActiveTrue(String name);

    List<Laboratory> findByActive(Boolean value);

    List<Laboratory> findByHospitalAndActiveTrue(Hospital hospital);

    Optional<Laboratory> findByIdAndActiveTrue(UUID id);

}
