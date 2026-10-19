package com.healthcare.backend.department.service;

import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.hospital.entity.HospitalUsersIdentity;
import com.healthcare.backend.hospital.repository.HospitalJoinRepository;
import com.healthcare.backend.hospital.repository.HospitalRepository;

import com.healthcare.backend.user.service.UserService;
import java.time.LocalDate;
import java.time.Period;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.healthcare.backend.auditlog.annotation.Auditable;
import com.healthcare.backend.common.exception.DuplicateResourceException;
import com.healthcare.backend.common.exception.RequiredIdentifierMissingException;
import com.healthcare.backend.common.exception.ResourceNotFoundException;
import com.healthcare.backend.department.dto.CreateDepartmentRequestDto;
import com.healthcare.backend.department.dto.DepartmentResponseDto;
import com.healthcare.backend.department.dto.DeptDoctorDto;
import com.healthcare.backend.department.dto.UpdateDeptDto;
import com.healthcare.backend.department.entity.Department;
import com.healthcare.backend.department.repository.DepartmentRepository;

@Service
public class DepartmentService {

        private final UserService userService;
        private final HospitalJoinRepository hospitalJoinRepository;
        private final HospitalRepository hospitalRepository;
        private DepartmentRepository departmentRepository;

        public DepartmentService(DepartmentRepository departmentRepository, HospitalRepository hospitalRepository,
                        HospitalJoinRepository hospitalJoinRepository, UserService userService) {
                this.departmentRepository = departmentRepository;
                this.hospitalRepository = hospitalRepository;
                this.hospitalJoinRepository = hospitalJoinRepository;
                this.userService = userService;
        }

        @Auditable(action = "DEPARTMENT_CREATED", entityType = "HOSPITAL", entityId = "#request.hospitalId")
        public String createDepartment(CreateDepartmentRequestDto request) {

                if (request.getName() == null || request.getHospitalId() == null) {
                        throw new RequiredIdentifierMissingException("Department name or Hospital Id can't be null.");
                }

                Boolean existing = departmentRepository.existsByName(request.getName());
                if (existing) {
                        throw new DuplicateResourceException("Department with this name already exists");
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

        @Auditable(action = "DEPARTMENT_DEACTIVATED", entityType = "DEPARTMENT", entityId = "#id")
        public void deactivateDepartment(UUID id) {

                Department department = departmentRepository.findByIdAndActiveTrue(id)
                                .orElseThrow(() -> new ResourceNotFoundException("No such active department exists."));

                department.setActive(false);
                departmentRepository.save(department);
        }

        @Auditable(action = "DEPARTMENT_ACTIVATED", entityType = "DEPARTMENT", entityId = "#id")
        public void activateDepartment(UUID id) {

                Department department = departmentRepository.findById(id)
                                .orElseThrow(() -> new ResourceNotFoundException("No such active department exists."));

                department.setActive(true);
                departmentRepository.save(department);
        }

        public List<DeptDoctorDto> getDeptDoctors(UUID deptId) {
                Department dept = departmentRepository.findById(deptId).orElseThrow(
                                () -> new ResourceNotFoundException("No such department exists."));

                List<HospitalUsersIdentity> users = hospitalJoinRepository.findByDepartment(dept);

                List<DeptDoctorDto> result = new ArrayList<>();

                for (HospitalUsersIdentity doctor : users) {
                        DeptDoctorDto dto = new DeptDoctorDto();
                        var profile = userService.viewProfile(doctor.getUser().getId());

                        Integer age = Period.between(profile.getDateOfBirth(), LocalDate.now()).getYears();

                        String fullName = profile.getFirstName() + " " + profile.getLastName();

                        dto.setName(fullName);
                        dto.setAge(age);
                        dto.setEmail(doctor.getUser().getEmail());
                        dto.setIdentityId(doctor.getId());
                        dto.setMetadata(profile.getMetadata());
                        dto.setPhone(profile.getPhone());
                        dto.setConsultationFee(doctor.getDepartmentConsultationFee().get(dept));

                        result.add(dto);
                }

                return result;

        }

        public void editDepartment(UpdateDeptDto request) {
                Department dept = departmentRepository.findById(request.getDeptId()).orElseThrow(
                                () -> new ResourceNotFoundException("No such department exists."));

                dept.setName(request.getName());
                departmentRepository.save(dept);
        }
}
