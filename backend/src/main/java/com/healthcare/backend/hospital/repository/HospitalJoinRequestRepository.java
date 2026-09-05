package com.healthcare.backend.hospital.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.backend.hospital.entity.HospitalJoinRequest;
import com.healthcare.backend.hospital.enums.HospitalJoinRequestStatus;

public interface HospitalJoinRequestRepository extends JpaRepository<HospitalJoinRequest, UUID> {

    boolean existsByHospitalIdAndUserIdAndStatus(UUID hospitalId, UUID userId, HospitalJoinRequestStatus status);
}
