package com.healthcare.backend.rolepermission.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.healthcare.backend.rolepermission.dto.PermissionSetRequestDto;
import com.healthcare.backend.rolepermission.dto.PermissionSetResponseDto;
import com.healthcare.backend.rolepermission.service.RolePermissionService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;


@RestController
@RequestMapping("/role-permissions")
public class RolePermissionController {

    private RolePermissionService rolePermissionService;

    public RolePermissionController(RolePermissionService rolePermissionService){
        this.rolePermissionService = rolePermissionService;
    }

    @PostMapping("/set")
    @PreAuthorize("@hospitalSecurity.hasHospitalPermission(#id, 'SET_ROLE_PERMISSIONS')")
    public ResponseEntity<PermissionSetResponseDto> setPermissions(
                    @RequestBody PermissionSetRequestDto request) {
        
        PermissionSetResponseDto response = rolePermissionService.setPermissions(request);
        
        return ResponseEntity.ok(response);
    }
    
}
