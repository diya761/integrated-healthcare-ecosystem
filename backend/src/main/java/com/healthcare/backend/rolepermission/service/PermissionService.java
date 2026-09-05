package com.healthcare.backend.rolepermission.service;

import org.springframework.stereotype.Service;

import com.healthcare.backend.rolepermission.dto.AddPermissionRequestDto;
import com.healthcare.backend.rolepermission.entity.Permission;
import com.healthcare.backend.rolepermission.repository.PermissionRepository;

@Service
public class PermissionService {

    private PermissionRepository permissionRepository;

    public PermissionService(PermissionRepository permissionRepository){
        this.permissionRepository = permissionRepository;
    }

    public String addPermission(AddPermissionRequestDto request){
        Permission permission = new Permission();
        permission.setName(request.getName());
        permission.setDescription(request.getDescription());

        permissionRepository.save(permission);

        return "Permission added successfully";
    }
}
