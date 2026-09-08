package com.healthcare.backend.rolepermission.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.healthcare.backend.rolepermission.dto.PermissionSetRequestDto;
import com.healthcare.backend.rolepermission.dto.PermissionSetResponseDto;
import com.healthcare.backend.rolepermission.dto.ViewRolePermissionDto;
import com.healthcare.backend.rolepermission.service.RolePermissionService;

import java.util.List;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.GetMapping;


@RestController
@RequestMapping("/role-permissions")
public class RolePermissionController {

    private RolePermissionService rolePermissionService;

    public RolePermissionController(RolePermissionService rolePermissionService){
        this.rolePermissionService = rolePermissionService;
    }

    @PostMapping("/set")
    @PreAuthorize("@hospitalSecurity.hasRolePermission(#request.roleId, 'SET_ROLE_PERMISSION')")
    public ResponseEntity<PermissionSetResponseDto> setPermissions(
                    @RequestBody PermissionSetRequestDto request) {
        
        PermissionSetResponseDto response = rolePermissionService.setPermissions(request);
        
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/delete/{rpId}")
    @PreAuthorize("@hospitalSecurity.canDeleteRolePermission(#rpId)")
    public ResponseEntity<String> deleteRolePermission(@PathVariable UUID rpId){

        Boolean response = rolePermissionService.deleteRolePermission(rpId);

        if(!response){
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok("Permission deleted successfully.");
    }

    @GetMapping("/view/{hospitalId}")
    @PreAuthorize("isAuthenticated()")
    // @PreAuthorize("@hospitalSecurity.hasHospitalPermission(#hospitalId, 'VIEW_ROLES_PERMISSIONS')")
    public ResponseEntity<List<ViewRolePermissionDto>> viewAllRolesAndPermissions(@PathVariable UUID hospitalId) {

        List<ViewRolePermissionDto> response = rolePermissionService.viewAllRolesAndPermissions(hospitalId);

        return ResponseEntity.ok(response);
    }
    
    
}
