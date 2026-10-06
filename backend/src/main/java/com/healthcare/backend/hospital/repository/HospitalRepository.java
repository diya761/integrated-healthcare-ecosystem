package com.healthcare.backend.hospital.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.hospital.enums.HospitalStatus;

public interface HospitalRepository extends JpaRepository<Hospital, UUID> {

    Optional<Hospital> findByNameAndStatus(String name, HospitalStatus status);

    Optional<Hospital> findByIdAndStatus(UUID id, HospitalStatus status);

    Optional<Hospital> findByEmailAndStatus(String email, HospitalStatus status);

    long countByStatus(HospitalStatus status);

    Optional<List<Hospital> > findByStatus(HospitalStatus status);
}
