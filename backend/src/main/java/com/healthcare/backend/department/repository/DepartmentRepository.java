package com.healthcare.backend.department.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.backend.department.entity.Department;
import com.healthcare.backend.hospital.entity.Hospital;

public interface DepartmentRepository extends JpaRepository<Department, UUID> {

    Optional<Department> findByName(String name);

    Optional<Department> findByNameAndActiveTrue(String name);

    Optional<Department> findByIdAndActiveTrue(UUID id);

    List<Department> findByActive(Boolean value);

    Optional<Department> findByNameAndHospital(String name, Hospital hospital);

    Optional<Department> findByIdAndHospital(UUID id, Hospital hospital);

    List<Department> findByHospital(Hospital hospital);

    boolean existsByName(String name);
}
