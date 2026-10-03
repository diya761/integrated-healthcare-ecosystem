package com.healthcare.backend.hospital.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.backend.hospital.entity.NewHospitalRequest;

public interface NewHospitalRequestRepository extends JpaRepository<NewHospitalRequest, UUID> {

}
