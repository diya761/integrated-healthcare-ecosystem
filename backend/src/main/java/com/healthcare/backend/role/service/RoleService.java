package com.healthcare.backend.role.service;

import com.healthcare.backend.hospital.repository.HospitalRepository;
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

        if(roleRepository.findByRoleName(request.getRoleName()).isPresent()){
            throw new RuntimeException("Duplicate role cannot be created.");
        }

        Role role = new Role();
        role.setRoleName(request.getRoleName());

        RoleResponseDto roleResponseDto = new RoleResponseDto();
        roleResponseDto.setId(role.getId());
        roleResponseDto.setRoleName(role.getRoleName());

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

}
