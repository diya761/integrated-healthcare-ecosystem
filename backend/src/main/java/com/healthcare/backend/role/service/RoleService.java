package com.healthcare.backend.role.service;

import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.hospital.repository.HospitalRepository;
import com.healthcare.backend.rolepermission.dto.PermissionSetRequestDto;
import com.healthcare.backend.rolepermission.service.RolePermissionService;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

import com.healthcare.backend.role.dto.AddRoleDto;
import com.healthcare.backend.role.dto.RoleResponseDto;
import com.healthcare.backend.role.entity.Role;
import com.healthcare.backend.role.repository.RoleRepository;

@Service
public class RoleService {

    private final RolePermissionService rolePermissionService;
    private final HospitalRepository hospitalRepository;
    private RoleRepository roleRepository;

    public RoleService(RoleRepository roleRepository, HospitalRepository hospitalRepository, RolePermissionService rolePermissionService){
        this.roleRepository = roleRepository;
        this.hospitalRepository = hospitalRepository;
        this.rolePermissionService = rolePermissionService;
    }

    public RoleResponseDto createRole(AddRoleDto request){

        if(roleRepository.findByName(request.getName()).isPresent()){
            throw new RuntimeException("Duplicate role cannot be created.");
        }

        Role role = new Role();
        role.setName(request.getName());

        RoleResponseDto roleResponseDto = new RoleResponseDto();
        roleResponseDto.setId(role.getId());
        roleResponseDto.setName(role.getName());

        if(request.getHospitalId() != null){
            role.setHospital(hospitalRepository
                .findById(request.getHospitalId())
                .orElseThrow(()->
                    new RuntimeException("Hospital doesn't exist.")));

            roleResponseDto.setHospitalId(role.getHospital().getId());
            roleResponseDto.setHospitalName(role.getHospital().getName());
        }
        roleRepository.save(role);
        roleResponseDto.setId(role.getId());

        return roleResponseDto;
    }


    public void createDefaultRolesForHospital(Hospital hospital){
        // Add role HospitalAdmin and its permissions to every hospital when created
        Role roleAdmin = new Role();
        roleAdmin.setName("ROLE_HOSPITAL_ADMIN");
        roleAdmin.setHospital(hospital);

        roleRepository.save(roleAdmin);

        List<String> AdminPermissions = new ArrayList<>(List.of(
            "ADD_ROLE", "APPROVE_HOSPITAL_JOIN_REQUEST", "UPDATE_HOSPITAL_DETAILS", 
            "SET_ROLE_PERMISSIONS")
        );

        for(String permission: AdminPermissions){
            PermissionSetRequestDto setAdminPermission = new PermissionSetRequestDto(
                    roleAdmin.getName(),
                    permission
                );
            rolePermissionService.setPermissions(setAdminPermission);
        }
        
         
        // Add role Patient to every hospital when created
        Role rolePatient = new Role();
        rolePatient.setName("ROLE_PATIENT");
        rolePatient.setHospital(hospital);
        roleRepository.save(rolePatient);


        // Add role Doctor to every hospital when created
        Role roleDoctor = new Role();
        roleDoctor.setName("ROLE_DOCTOR");
        roleDoctor.setHospital(hospital);

        roleRepository.save(roleDoctor);
    }

}
