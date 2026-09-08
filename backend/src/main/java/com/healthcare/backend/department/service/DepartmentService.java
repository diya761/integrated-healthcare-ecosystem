package com.healthcare.backend.department.service;

import com.healthcare.backend.hospital.repository.HospitalRepository;

import java.util.List;

import org.springframework.stereotype.Service;

import com.healthcare.backend.department.dto.CreateDepartmentRequestDto;
import com.healthcare.backend.department.dto.DepartmentResponseDto;
import com.healthcare.backend.department.entity.Department;
import com.healthcare.backend.department.repository.DepartmentRepository;

@Service 
public class DepartmentService {

    private final HospitalRepository hospitalRepository;
    private DepartmentRepository departmentRepository;

    public DepartmentService(DepartmentRepository departmentRepository, HospitalRepository hospitalRepository){
        this.departmentRepository = departmentRepository;
        this.hospitalRepository = hospitalRepository;
    }

    public String createDepartment(CreateDepartmentRequestDto request){

        if(request.getName() == null || request.getHospitalId() == null){
            throw new RuntimeException("Department name or Hospital Id can't be null.");
        }

        Department department = new Department();
        department.setName(request.getName());
        department.setHospital(hospitalRepository
                        .findById(request.getHospitalId())
                        .orElseThrow(() -> new RuntimeException("No hospital exists with id: " + request.getHospitalId())));
        
        Department saved = departmentRepository.save(department);

        return "Department created with id: " + saved.getId();

    }

    public DepartmentResponseDto findDepartment(String name){

        Department department = departmentRepository.findByNameAndActiveTrue(name)
                                    .orElseThrow(() -> new RuntimeException("No such active department exists."));

        return new DepartmentResponseDto(
            department.getId(),
            department.getName(),
            department.getHospital().getName()
        );
    }

    public List<DepartmentResponseDto> viewDepartments(){

        List<Department> departments = departmentRepository.findByActive(true);

        return departments.stream()
                .map(dept -> 
                    new DepartmentResponseDto(
                        dept.getId(),
                        dept.getName(),
                        dept.getHospital().getName()
                    )
                )
                .toList();
    }

    public void deactivateDepartment(String name){

        Department department = departmentRepository.findByNameAndActiveTrue(name)
                                .orElseThrow(() -> 
                                new RuntimeException("No such active department exists."));

        department.setActive(false);
        departmentRepository.save(department);
    }
}
