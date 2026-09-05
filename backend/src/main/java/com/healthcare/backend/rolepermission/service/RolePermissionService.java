package com.healthcare.backend.rolepermission.service;

import org.springframework.stereotype.Service;
import com.healthcare.backend.role.entity.Role;
import com.healthcare.backend.role.repository.RoleRepository;
import com.healthcare.backend.rolepermission.dto.PermissionSetRequestDto;
import com.healthcare.backend.rolepermission.dto.PermissionSetResponseDto;
import com.healthcare.backend.rolepermission.entity.Permission;
import com.healthcare.backend.rolepermission.entity.RolePermission;
import com.healthcare.backend.rolepermission.repository.PermissionRepository;
import com.healthcare.backend.rolepermission.repository.RolePermissionRepository;

@Service
public class RolePermissionService {

    private RolePermissionRepository rolePermissionRepository;
    private RoleRepository roleRepository;
    private PermissionRepository permissionRepository;

    public RolePermissionService(RolePermissionRepository rolePermissionRepository,
        RoleRepository roleRepository, PermissionRepository permissionRepository
    ){
        this.rolePermissionRepository = rolePermissionRepository;
        this.roleRepository = roleRepository;
        this.permissionRepository = permissionRepository;
    }

    public PermissionSetResponseDto setPermissions(PermissionSetRequestDto request){

        Role role = roleRepository.findByName(request.getRoleName())
                            .orElseThrow(() -> new RuntimeException("No such role exists."));

        Permission permission = permissionRepository.findByName(request.getPermissionName())
                            .orElseThrow(() -> new RuntimeException("No such role exists."));


        RolePermission rp = new RolePermission();
        rp.setPermission(permission);
        rp.setRole(role);

        rolePermissionRepository.save(rp);

        return new PermissionSetResponseDto(
            rp.getRole().getName(),
            rp.getPermission().getName(),
            "Permissions set successfully"
        );



    }
}
