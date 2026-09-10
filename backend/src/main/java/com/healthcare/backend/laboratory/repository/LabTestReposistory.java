package com.healthcare.backend.laboratory.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.backend.laboratory.entity.LabTest;

public interface LabTestReposistory extends JpaRepository<LabTest, UUID>{

}
