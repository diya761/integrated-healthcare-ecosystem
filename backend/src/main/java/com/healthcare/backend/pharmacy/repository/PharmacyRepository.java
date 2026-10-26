package com.healthcare.backend.pharmacy.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.backend.pharmacy.entity.Pharmacy;
import java.util.Optional;
import java.util.List;
import com.healthcare.backend.hospital.entity.Hospital;



public interface PharmacyRepository extends JpaRepository<Pharmacy, UUID> {

    Optional<Pharmacy> findByIdAndActiveTrue(UUID id);

    List<Pharmacy> findByHospital(Hospital hospital);

    Optional<Pharmacy> findByNameAndHospitalAndActiveTrue(String name, Hospital hospital);

    Optional<Pharmacy> findByIdAndHospitalAndActiveTrue(UUID id, Hospital hospital);

    boolean existsByLicenceNumber(String licenceNumber);

    List<Pharmacy> findByActiveTrue();
}
