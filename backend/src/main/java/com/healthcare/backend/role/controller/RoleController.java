package com.healthcare.backend.role.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.healthcare.backend.role.dto.AddRoleDto;
import com.healthcare.backend.role.dto.RoleResponseDto;
import com.healthcare.backend.role.service.RoleService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;


@RestController
@RequestMapping("/role")
public class RoleController {

    private RoleService roleService;

    public RoleController(RoleService roleService){
        this.roleService = roleService;
    }

    @PostMapping("/add")
    @PreAuthorize("@hospitalSecurity.hasHospitalRole(#request.hospitalId, 'ROLE_HOSPITAL_ADMIN')")
    public ResponseEntity<RoleResponseDto> addRole(@RequestBody AddRoleDto request) {

        RoleResponseDto response = roleService.createRole(request);
        
        return ResponseEntity.ok(response);
    }
    

}
