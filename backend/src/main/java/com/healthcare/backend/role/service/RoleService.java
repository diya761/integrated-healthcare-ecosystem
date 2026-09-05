package com.healthcare.backend.role.service;

import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.hospital.repository.HospitalRepository;

import java.util.List;

import org.springframework.stereotype.Service;

import com.healthcare.backend.role.dto.AddRoleDto;
import com.healthcare.backend.role.dto.RoleResponseDto;
import com.healthcare.backend.role.entity.Role;
import com.healthcare.backend.role.repository.RoleRepository;

@Service
public class RoleService {

    private final HospitalRepository hospitalRepository;
    private RoleRepository roleRepository;

    public RoleService(RoleRepository roleRepository, HospitalRepository hospitalRepository){
        this.roleRepository = roleRepository;
        this.hospitalRepository = hospitalRepository;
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
        // Add role HospitalAdmin to every hospital when created
        Role role1 = new Role();
        role1.setName("ROLE_HOSPITAL_ADMIN");
        role1.setHospital(hospital);

        // Add role Patient to every hospital when created
        Role role2 = new Role();
        role2.setName("ROLE_PATIENT");
        role2.setHospital(hospital);

        // Add role Doctor to every hospital when created
        Role role3 = new Role();
        role3.setName("ROLE_DOCTOR");
        role3.setHospital(hospital);

        roleRepository.saveAll(List.of(role1, role2, role3));

    }

}
