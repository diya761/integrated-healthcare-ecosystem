package com.healthcare.backend.hospital.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.hospital.entity.HospitalUsersIdentity;
import java.util.List;
import java.util.Optional;

import com.healthcare.backend.role.entity.Role;
import com.healthcare.backend.user.entity.Users;
import com.healthcare.backend.laboratory.entity.Laboratory;
import com.healthcare.backend.pharmacy.entity.Pharmacy;

public interface HospitalJoinRepository extends JpaRepository<HospitalUsersIdentity, UUID> {

    List<HospitalUsersIdentity> findByHospital(Hospital hospital);

    Optional<HospitalUsersIdentity> findByUserAndHospitalAndRole(Users user, Hospital hospital, Role role);

    List<HospitalUsersIdentity> findByUserAndRole(Users user, Role role);

    boolean existsByRoleAndHospital(Role role, Hospital hospital);

    List<HospitalUsersIdentity> findByUser(Users user);

    List<HospitalUsersIdentity> findByLabsContaining(Laboratory lab);

    List<HospitalUsersIdentity> findByRoleAndPharmacies(Role role, List<Pharmacy> pharmacies);

    @Query("""
            SELECT i FROM HospitalUsersIdentity i
            LEFT JOIN FETCH i.role r
            WHERE r.name = :roleName
            """)
    List<HospitalUsersIdentity> findByRoleName(@Param("roleName") String roleName);

    @Query("""
            SELECT i FROM HospitalUsersIdentity i
            LEFT JOIN FETCH i.role r
            LEFT JOIN FETCH i.hospital h
            WHERE h.id = :hospitalId
            AND r.name = :roleName
            """)
    List<HospitalUsersIdentity> findByHospitalAndRoleName(@Param("hospitalId") UUID hospitalId,
            @Param("roleName") String roleName);
}
