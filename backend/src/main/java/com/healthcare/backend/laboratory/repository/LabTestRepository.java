package com.healthcare.backend.laboratory.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.backend.laboratory.entity.LabTest;
import java.util.List;
import com.healthcare.backend.laboratory.entity.Laboratory;


public interface LabTestRepository extends JpaRepository<LabTest, UUID>{

    List<LabTest> findByNameAndLab(String name, Laboratory lab);
}
