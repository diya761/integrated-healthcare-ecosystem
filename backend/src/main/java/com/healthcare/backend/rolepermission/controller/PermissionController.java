package com.healthcare.backend.rolepermission.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.healthcare.backend.rolepermission.dto.AddPermissionRequestDto;
import com.healthcare.backend.rolepermission.service.PermissionService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;


@RestController
@RequestMapping("/permission")
public class PermissionController {

    private PermissionService permissionService;

    public PermissionController(PermissionService permissionService){
        this.permissionService = permissionService;
    }

    @PostMapping("/add")
    public ResponseEntity<String> addPermission(@RequestBody AddPermissionRequestDto request) {
        
        String result = permissionService.addPermission(request);
        
        return ResponseEntity.ok(result);
    }
    

}
