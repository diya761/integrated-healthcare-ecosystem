package com.healthcare.backend.hospital.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.healthcare.backend.department.entity.Department;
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

        List<HospitalUsersIdentity> findByRoleAndPharmaciesContaining(Role role, Pharmacy pharmacy);

        List<HospitalUsersIdentity> findByPharmaciesContaining(Pharmacy pharmacy);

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

        @Modifying
        @Query("DELETE FROM HospitalUsersIdentity h WHERE h.id = :identityId")
        void deleteRoleById(@Param("identityId") UUID identityId);

        @Query("SELECT h FROM HospitalUsersIdentity h JOIN h.departmentConsultationFee m WHERE KEY(m) = :department")
        List<HospitalUsersIdentity> findByDepartment(@Param("department") Department department);

        @Query("""
                        SELECT COUNT(i) > 0 FROM HospitalUsersIdentity i
                        JOIN i.role r
                        JOIN i.user u
                        WHERE u.id = :userId
                        AND r.name = :roleName
                        """)
        boolean existsByUserIdAndRoleName(@Param("userId") UUID userId,
                        @Param("roleName") String roleName);

}
