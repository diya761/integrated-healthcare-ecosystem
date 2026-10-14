package com.healthcare.backend.hospital.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.healthcare.backend.hospital.entity.HospitalJoinRequest;
import com.healthcare.backend.hospital.enums.HospitalJoinRequestStatus;
import java.util.List;
import java.util.Optional;

import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.hospital.entity.HospitalUsersIdentity;

public interface HospitalJoinRequestRepository extends JpaRepository<HospitalJoinRequest, UUID> {

        @Query("SELECT COUNT(hjr) > 0 FROM HospitalJoinRequest hjr " +
                        "WHERE hjr.hospital.id = :hospitalId " +
                        "AND hjr.user.id = :userId " +
                        "AND hjr.requestedRoleName = :requestedRoleName " +
                        "AND (hjr.status = 'PENDING' OR hjr.status = 'APPROVED') " +
                        "AND (:departmentId IS NULL OR hjr.department.id = :departmentId) " +
                        "AND (:labId IS NULL OR hjr.lab.id = :labId) " +
                        "AND (:pharmacyId IS NULL OR hjr.pharmacy.id = :pharmacyId)")
        boolean existsDuplicateRequest(
                        @Param("hospitalId") UUID hospitalId,
                        @Param("userId") UUID userId,
                        @Param("requestedRoleName") String requestedRoleName,
                        @Param("departmentId") UUID departmentId,
                        @Param("labId") UUID labId,
                        @Param("pharmacyId") UUID pharmacyId);

        Optional<HospitalJoinRequest> findByIdentity(HospitalUsersIdentity identity);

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
