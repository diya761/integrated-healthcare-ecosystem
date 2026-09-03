package com.healthcare.backend.role.service;

import org.springframework.stereotype.Service;

import com.healthcare.backend.role.dto.AddRoleDto;
import com.healthcare.backend.role.entity.Role;
import com.healthcare.backend.role.repository.RoleRepository;

@Service
public class RoleService {

    private RoleRepository roleRepository;

    public RoleService(RoleRepository roleRepository){
        this.roleRepository = roleRepository;
    }

    public Role createRole(AddRoleDto request){
        Role role = new Role();
        role.setRoleName(request.getRoleName());

        roleRepository.save(role);

        return role;
    }

}
