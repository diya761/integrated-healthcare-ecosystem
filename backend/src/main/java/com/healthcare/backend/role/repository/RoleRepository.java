package com.healthcare.backend.role.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.role.entity.Role;

public interface RoleRepository extends JpaRepository<Role, UUID>{

    Optional<Role> findByNameAndActiveTrue(String roleName);

    Optional<Role> findByIdAndActiveTrue(UUID roleId);

    Optional<Role> findByNameAndHospitalAndActiveTrue(String name, Hospital hospital);

    List<Role> findByHospitalAndActiveTrue(Hospital hospital);

    Optional<Role> findByNameAndActiveTrueAndHospitalIsNull(String name);
}
