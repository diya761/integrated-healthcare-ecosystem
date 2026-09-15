package com.healthcare.backend.leave.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.healthcare.backend.leave.entity.Leave;
import java.util.List;
import java.util.Optional;

import com.healthcare.backend.leave.enums.LeaveStatus;
import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.hospital.entity.HospitalUsersIdentity;




public interface LeaveRepository extends JpaRepository<Leave, UUID> {

    Optional<Leave> findByIdAndStatus(UUID id, LeaveStatus status);

    List<Leave> findByHospital(Hospital hospital);

    List<Leave> findByTakenBy(HospitalUsersIdentity takenBy);

    @Query("""
            SELECT l from Leave l
            WHERE l.id = :id AND l.status != :rejected AND l.status != :cancelled
            """)
    Optional<Leave> findByIdAndStatusNotRejectedNotCancelled(
        @Param("id") UUID id,
        @Param("rejected") LeaveStatus rejected,
        @Param("cancelled") LeaveStatus cancelled 
    );
}
