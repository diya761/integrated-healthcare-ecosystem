package com.healthcare.backend.hospital.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.backend.hospital.entity.NewHospitalRequest;
import com.healthcare.backend.hospital.enums.AddHospitalRequestStatus;
import java.util.List;


public interface NewHospitalRequestRepository extends JpaRepository<NewHospitalRequest, UUID> {

    long countByStatus(AddHospitalRequestStatus status);

    List<NewHospitalRequest> findByStatus(AddHospitalRequestStatus status);
}
