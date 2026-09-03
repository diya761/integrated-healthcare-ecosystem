package com.healthcare.backend.role.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.healthcare.backend.role.dto.AddRoleDto;
import com.healthcare.backend.role.entity.Role;
import com.healthcare.backend.role.service.RoleService;

import org.springframework.http.ResponseEntity;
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
    public ResponseEntity<Role> addRole(@RequestBody AddRoleDto request) {

        Role response = roleService.createRole(request);
        
        return ResponseEntity.ok(response);
    }
    

}
