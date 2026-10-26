package com.healthcare.backend.laboratory.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.backend.laboratory.entity.LabTestRequest;
import java.util.List;
import com.healthcare.backend.laboratory.entity.Laboratory;


public interface LabTestRequestRepository extends JpaRepository<LabTestRequest, UUID>{

    List<LabTestRequest> findByLab(Laboratory lab);
}
