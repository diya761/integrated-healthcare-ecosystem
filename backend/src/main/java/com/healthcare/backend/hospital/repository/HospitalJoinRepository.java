package com.healthcare.backend.hospital.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.hospital.entity.HospitalUsersIdentity;
import java.util.List;
import java.util.Optional;

import com.healthcare.backend.role.entity.Role;
import com.healthcare.backend.user.entity.Users;




public interface HospitalJoinRepository extends JpaRepository<HospitalUsersIdentity, UUID> {

    List<HospitalUsersIdentity> findByHospital(Hospital hospital);

    Optional<HospitalUsersIdentity> findByUserAndHospitalAndRole(Users user, Hospital hospital, Role role);

    List<HospitalUsersIdentity> findByUserAndRole(Users user, Role role);

    boolean existsByRoleAndHospital(Role role, Hospital hospital);
}
