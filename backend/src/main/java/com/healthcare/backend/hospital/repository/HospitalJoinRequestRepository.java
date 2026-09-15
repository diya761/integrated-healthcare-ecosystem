package com.healthcare.backend.hospital.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.healthcare.backend.hospital.entity.HospitalJoinRequest;
import com.healthcare.backend.hospital.enums.HospitalJoinRequestStatus;

import java.util.List;
import com.healthcare.backend.hospital.entity.Hospital;

public interface HospitalJoinRequestRepository extends JpaRepository<HospitalJoinRequest, UUID> {

    boolean existsByHospitalIdAndUserIdAndRequestedRoleNameAndStatus(UUID hospitalId, UUID userId, String requestedRoleName, HospitalJoinRequestStatus status);

    @Query("""
            SELECT r FROM HospitalJoinRequest r
            WHERE r.hospital = :hospital
            AND r.status = :status
            AND r.requestedRoleName != 'ROLE_HOSPITAL_ADMIN'
            """)
    List<HospitalJoinRequest> findByHospitalAndStatusHospitalAdminView(
            @Param("hospital") Hospital hospital,
            @Param("status") HospitalJoinRequestStatus status);

    @Query("""
            SELECT r FROM HospitalJoinRequest r
            WHERE r.hospital = :hospital
            AND r.requestedRoleName != 'ROLE_HOSPITAL_ADMIN'
            """)
    List<HospitalJoinRequest> findByHospitalAndHospitalAdminView(
            @Param("hospital") Hospital hospital);

    @Query("""
            SELECT r FROM HospitalJoinRequest r
            WHERE r.status = :status
            AND r.requestedRoleName = 'ROLE_HOSPITAL_ADMIN'
            """)
    List<HospitalJoinRequest> findByStatusSuperAdminView(@Param("status") HospitalJoinRequestStatus status);

    List<HospitalJoinRequest> findByHospital(Hospital hospital);

    List<HospitalJoinRequest> findByRequestedRoleName(String requestedRoleName);
}
