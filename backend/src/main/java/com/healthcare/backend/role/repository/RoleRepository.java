package com.healthcare.backend.role.repository;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.role.entity.Role;

public interface RoleRepository extends JpaRepository<Role, UUID>{

    Optional<Role> findByName(String roleName);

    Optional<Role> findByNameAndHospital(String name, Hospital hospital);

    Optional<Role> findByNameAndHospitalIsNull(String name);
}
