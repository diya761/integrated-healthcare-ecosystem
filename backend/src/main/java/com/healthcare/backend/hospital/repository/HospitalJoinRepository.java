package com.healthcare.backend.hospital.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.hospital.entity.HospitalUsersIdentity;
import java.util.List;
import com.healthcare.backend.role.entity.Role;



public interface HospitalJoinRepository extends JpaRepository<HospitalUsersIdentity, UUID> {

    List<HospitalUsersIdentity> findByHospital(Hospital hospital);

    boolean existsByRoleAndHospital(Role role, Hospital hospital);
}
