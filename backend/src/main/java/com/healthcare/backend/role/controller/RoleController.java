package com.healthcare.backend.role.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.healthcare.backend.role.dto.AddRoleDto;
import com.healthcare.backend.role.dto.RoleResponseDto;
import com.healthcare.backend.role.service.RoleService;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;

@RestController
@RequestMapping("/role")
public class RoleController {

    private RoleService roleService;

    public RoleController(RoleService roleService){
        this.roleService = roleService;
    }

    @PostMapping("/add")
    @PreAuthorize("@hospitalSecurity.hasHospitalPermission(#request.hospitalId, 'ADD_ROLE')")
    public ResponseEntity<RoleResponseDto> addRole(@RequestBody AddRoleDto request) {

        RoleResponseDto response = roleService.createRole(request);
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/view-permissions/{roleId}")
    @PreAuthorize("@hospitalSecurity.hasRolePermission(#roleId, 'VIEW_PERMISSIONS_OF_A_ROLE')")
    public ResponseEntity<Map<UUID, List<String>>> viewPermissions(@PathVariable UUID roleId) {

        Map<UUID, List<String>> response = roleService.viewPermissions(roleId);
        
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/deactivate/{roleId}")
    @PreAuthorize("@hospitalSecurity.hasRolePermission(#roleId, 'DEACTIVATE_ROLE')")
    public ResponseEntity<String> deactivateRole(@PathVariable UUID roleId){

        roleService.deactivateRole(roleId);
        return ResponseEntity.ok("Role successfully deactivated.");
    }
    
    

}
