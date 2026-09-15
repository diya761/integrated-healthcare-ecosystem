package com.healthcare.backend.rolepermission.service;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.healthcare.backend.auditlog.annotation.Auditable;
import com.healthcare.backend.common.exception.ResourceNotFoundException;
import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.hospital.enums.HospitalStatus;
import com.healthcare.backend.hospital.repository.HospitalRepository;
import com.healthcare.backend.role.entity.Role;
import com.healthcare.backend.role.repository.RoleRepository;
import com.healthcare.backend.rolepermission.dto.PermissionSetRequestDto;
import com.healthcare.backend.rolepermission.dto.PermissionSetResponseDto;
import com.healthcare.backend.rolepermission.dto.ViewRolePermissionDto;
import com.healthcare.backend.rolepermission.entity.Permission;
import com.healthcare.backend.rolepermission.entity.RolePermission;
import com.healthcare.backend.rolepermission.repository.PermissionRepository;
import com.healthcare.backend.rolepermission.repository.RolePermissionRepository;

@Service
public class RolePermissionService {

    private RolePermissionRepository rolePermissionRepository;
    private RoleRepository roleRepository;
    private PermissionRepository permissionRepository;
    private HospitalRepository hospitalRepository;

    public RolePermissionService(RolePermissionRepository rolePermissionRepository,
            RoleRepository roleRepository, PermissionRepository permissionRepository,
            HospitalRepository hospitalRepository) {
        this.rolePermissionRepository = rolePermissionRepository;
        this.roleRepository = roleRepository;
        this.permissionRepository = permissionRepository;
        this.hospitalRepository = hospitalRepository;
    }

    @Auditable (
        action = "SET_ROLE_PERMISSIONS",
        entityType = "ROLE",
        entityId = "#request.roleId"
    )
    public PermissionSetResponseDto setPermissions(PermissionSetRequestDto request) {

        Role role = roleRepository.findByIdAndActiveTrue(request.getRoleId())
                .orElseThrow(() -> new ResourceNotFoundException("No such active role exists."));

        Permission permission = permissionRepository.findById(request.getPermissionId())
                .orElseThrow(() -> new ResourceNotFoundException("No such permission exists."));

        RolePermission rp = new RolePermission();
        rp.setPermission(permission);
        rp.setRole(role);

        rolePermissionRepository.save(rp);

        return new PermissionSetResponseDto(
                rp.getRole().getName(),
                rp.getPermission().getName(),
                "Permissions set successfully");
    }

    @Auditable (
        action = "DELETE_ROLE_PERMISSION_ENTRY",
        entityType = "ROLEPERMISSION",
        entityId = "#requestId"
    )
    public Boolean deleteRolePermission(UUID requestId) {
        Boolean existing = rolePermissionRepository.existsById(requestId);
        if (!existing) {
            return false;
        }
        rolePermissionRepository.deleteById(requestId);
        return true;
    }

    public List<ViewRolePermissionDto> viewAllRolesAndPermissions(UUID hospitalId){

        Hospital hospital = hospitalRepository.findByIdAndStatus(hospitalId, HospitalStatus.ACTIVE)
                                .orElseThrow(() -> new ResourceNotFoundException("No such hospital exists."));

        List<Role> roles = roleRepository.findByHospitalAndActiveTrue(hospital);

        System.out.println(roles);

        List<ViewRolePermissionDto> response= new ArrayList<>();

        for(Role role: roles){
            response.add(new ViewRolePermissionDto(
                role.getName(),
                role.getRolePermissions().stream().map(rp ->
                    rp.getPermission().getName()
                )
                .toList()
            ));
        }

        return response;
    }
}
