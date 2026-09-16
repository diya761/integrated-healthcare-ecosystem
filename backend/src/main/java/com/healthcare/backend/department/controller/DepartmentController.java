package com.healthcare.backend.department.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.healthcare.backend.department.dto.CreateDepartmentRequestDto;
import com.healthcare.backend.department.dto.DepartmentResponseDto;
import com.healthcare.backend.department.service.DepartmentService;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.PathVariable;


@RestController 
@RequestMapping("/department")
public class DepartmentController {

    private DepartmentService departmentService;

    public DepartmentController(DepartmentService departmentService){
        this.departmentService = departmentService;
    }

    @PostMapping("/create")
    @PreAuthorize("@hospitalSecurity.hasHospitalPermission(#request.hospitalId, 'CREATE_DEPARTMENT')")
    public ResponseEntity<String> createDepartment(@RequestBody CreateDepartmentRequestDto request) {
        
        String response = departmentService.createDepartment(request);
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/all")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<DepartmentResponseDto>> viewAllDepartments() {

        List<DepartmentResponseDto> departments = departmentService.viewDepartments();

        return ResponseEntity.ok(departments);
    }
    
    @GetMapping("/{name}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<DepartmentResponseDto> findDepartment(@RequestParam String name) {

        DepartmentResponseDto response = departmentService.findDepartment(name);

        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{name}")
    @PreAuthorize("@hospitalSecurity.canDeactivateDept(#deptName)")
    public ResponseEntity<String> deactivateDepartment(@PathVariable String deptName){

        departmentService.deactivateDepartment(deptName);

        return ResponseEntity.ok(deptName + "Department deactivated.");
    }
    
    
}
