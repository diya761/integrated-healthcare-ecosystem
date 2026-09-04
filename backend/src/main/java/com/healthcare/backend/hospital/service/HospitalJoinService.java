package com.healthcare.backend.hospital.service;

import org.springframework.stereotype.Service;

import com.healthcare.backend.department.entity.Department;
import com.healthcare.backend.department.repository.DepartmentRepository;
import com.healthcare.backend.hospital.dto.HospitalJoinDto;
import com.healthcare.backend.hospital.dto.HospitalJoinResponseDto;
import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.hospital.entity.HospitalUsersIdentity;
import com.healthcare.backend.hospital.enums.HospitalStatus;
import com.healthcare.backend.hospital.repository.HospitalJoinRepository;
import com.healthcare.backend.hospital.repository.HospitalRepository;
import com.healthcare.backend.laborartory.entity.Laboratory;
import com.healthcare.backend.laborartory.repository.LaboratoryRepository;
import com.healthcare.backend.role.entity.Role;
import com.healthcare.backend.role.repository.RoleRepository;
import com.healthcare.backend.user.entity.Users;
import com.healthcare.backend.user.repository.UserRepository;

@Service
public class HospitalJoinService {

    private HospitalJoinRepository hospitalJoinRepository;
    private HospitalRepository hospitalRepository;
    private DepartmentRepository departmentRepository;
    private LaboratoryRepository laboratoryRepository;
    private UserRepository userRepository;
    private RoleRepository roleRepository;

    public HospitalJoinService(HospitalJoinRepository hospitalJoinRepository,
            HospitalRepository hospitalRepository, DepartmentRepository departmentRepository,
            LaboratoryRepository laboratoryRepository, UserRepository userRepository,
            RoleRepository roleRepository
    ){
        this.hospitalJoinRepository = hospitalJoinRepository;
        this.hospitalRepository = hospitalRepository;
        this.departmentRepository = departmentRepository;
        this.laboratoryRepository = laboratoryRepository;
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
    }


    public HospitalJoinResponseDto joinHospital(HospitalJoinDto request){

        Hospital hospital = hospitalRepository.
                                findByNameAndStatus(request.getHospitalName(), HospitalStatus.ACTIVE)
                                .orElseThrow(() -> new RuntimeException("No such hospital exists"));
        Users user = userRepository.
                                findById(request.getUserId())
                                .orElseThrow(() -> new RuntimeException("No such user exists"));
        
        // Checking if requested role exists in the requested hospital
        Role role = roleRepository.
                                findByNameAndHospital(request.getRoleName(), hospital)
                                .orElseThrow(() -> new RuntimeException("No such role exists"));
        
        HospitalUsersIdentity result = new HospitalUsersIdentity();
        result.setHospital(hospital);
        result.setUser(user);
        result.setRole(role);


        if(request.getLabName() != null){
            Laboratory lab = laboratoryRepository
                                .findByName(request.getLabName())
                                .orElseThrow(() -> new RuntimeException("No such lab exists"));;
            result.setLab(lab);
        }
        
        if(request.getDepartmentName() != null){
            Department department = departmentRepository
                                .findByName(request.getDepartmentName())
                                .orElseThrow(() -> new RuntimeException("No such department exists"));;
            result.setDepartment(department);
        }

        hospitalJoinRepository.save(result);

        HospitalJoinResponseDto response = new HospitalJoinResponseDto(
            result.getId(),
            result.getHospital().getName(),
            result.getRole().getName(),
            "User successfully joined the hospital."
        );

        return response;
    }

}
