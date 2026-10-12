package com.healthcare.backend.department.service;

import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.hospital.repository.HospitalRepository;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.healthcare.backend.auditlog.annotation.Auditable;
import com.healthcare.backend.common.exception.RequiredIdentifierMissingException;
import com.healthcare.backend.common.exception.ResourceNotFoundException;
import com.healthcare.backend.department.dto.CreateDepartmentRequestDto;
import com.healthcare.backend.department.dto.DepartmentResponseDto;
import com.healthcare.backend.department.entity.Department;
import com.healthcare.backend.department.repository.DepartmentRepository;

@Service
public class DepartmentService {

        private final HospitalRepository hospitalRepository;
        private DepartmentRepository departmentRepository;

        public DepartmentService(DepartmentRepository departmentRepository, HospitalRepository hospitalRepository) {
                this.departmentRepository = departmentRepository;
                this.hospitalRepository = hospitalRepository;
        }

        @Auditable(action = "DEPARTMENT_CREATED", entityType = "HOSPITAL", entityId = "#request.hospitalId")
        public String createDepartment(CreateDepartmentRequestDto request) {

                if (request.getName() == null || request.getHospitalId() == null) {
                        throw new RequiredIdentifierMissingException("Department name or Hospital Id can't be null.");
                }

                Department department = new Department();
                department.setName(request.getName());
                department.setHospital(hospitalRepository
                                .findById(request.getHospitalId())
                                .orElseThrow(
                                                () -> new ResourceNotFoundException("No hospital exists with id: "
                                                                + request.getHospitalId())));

                Department saved = departmentRepository.save(department);

                return "Department created with id: " + saved.getId();

        }

        public DepartmentResponseDto findDepartment(String name) {

                Department department = departmentRepository.findByNameAndActiveTrue(name)
                                .orElseThrow(() -> new ResourceNotFoundException("No such active department exists."));

                return new DepartmentResponseDto(
                                department.getId(),
                                department.getName(),
                                department.getHospital().getId(),
                                department.getHospital().getName(),
                                department.isActive());
        }

        public List<DepartmentResponseDto> viewDepartments() {

                Set<Department> departments = new HashSet<>(departmentRepository.findByActive(true));

                return departments.stream()
                                .map(dept -> new DepartmentResponseDto(
                                                dept.getId(),
                                                dept.getName(),
                                                dept.getHospital().getId(),
                                                dept.getHospital().getName(),
                                                dept.isActive()))
                                .toList();
        }

        public List<DepartmentResponseDto> viewHospitalDepartments(UUID hospitalId) {

                Hospital hospital = hospitalRepository.findById(hospitalId).orElseThrow(
                                () -> new ResourceNotFoundException("Hospital not found"));

                List<Department> departments = departmentRepository.findByHospital(hospital);

                return departments.stream()
                                .map(dept -> new DepartmentResponseDto(
                                                dept.getId(),
                                                dept.getName(),
                                                dept.getHospital().getId(),
                                                dept.getHospital().getName(),
                                                dept.isActive()))
                                .toList();
        }

        @Auditable(action = "DEPARTMENT_DEACTIVATED", entityType = "DEPARTMENT", entityId = "#name")
        public void deactivateDepartment(UUID id) {

                Department department = departmentRepository.findByIdAndActiveTrue(id)
                                .orElseThrow(() -> new ResourceNotFoundException("No such active department exists."));

                department.setActive(false);
                departmentRepository.save(department);
        }
}
