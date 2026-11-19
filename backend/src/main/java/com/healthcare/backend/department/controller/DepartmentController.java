package com.healthcare.backend.department.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.healthcare.backend.department.dto.CreateDepartmentRequestDto;
import com.healthcare.backend.department.dto.DepartmentResponseDto;
import com.healthcare.backend.department.dto.DeptDoctorDto;
import com.healthcare.backend.department.dto.UpdateDeptDto;
import com.healthcare.backend.department.service.DepartmentService;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestParam;

@RestController
@RequestMapping("/department")
public class DepartmentController {

    private DepartmentService departmentService;

    public DepartmentController(DepartmentService departmentService) {
        this.departmentService = departmentService;
    }

    @PostMapping("/create")
    @PreAuthorize("@hospitalSecurity.hasHospitalPermission(#request.hospitalId, 'CREATE_DEPARTMENT')")
    public ResponseEntity<Map<String, String>> createDepartment(@RequestBody CreateDepartmentRequestDto request) {

        String response = departmentService.createDepartment(request);
        Map<String, String> result = new HashMap<>();
        result.put("message", response);

        return ResponseEntity.ok(result);
    }

    @GetMapping("/all")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<DepartmentResponseDto>> viewAllDepartments() {

        List<DepartmentResponseDto> departments = departmentService.viewDepartments();

        return ResponseEntity.ok(departments);
    }

    @GetMapping("/hospital")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<DepartmentResponseDto>> viewHospitalDepartments(@RequestParam String hospitalId) {

        UUID id = UUID.fromString(hospitalId);

        List<DepartmentResponseDto> departments = departmentService.viewHospitalDepartments(id);

        return ResponseEntity.ok(departments);
    }

    @GetMapping("/{name}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<DepartmentResponseDto> findDepartment(@RequestParam String name) {

        DepartmentResponseDto response = departmentService.findDepartment(name);

        return ResponseEntity.ok(response);
    }

    @PatchMapping("/deactivate")
    @PreAuthorize("@hospitalSecurity.canDeactivateDept(#id, 'DEACTIVATE_DEPARTMENT')")
    public ResponseEntity<Map<String, String>> deactivateDepartment(@RequestParam String id) {

        UUID deptId = UUID.fromString(id);
        departmentService.deactivateDepartment(deptId);
        Map<String, String> result = new HashMap<>();
        result.put("message", "Department Deactivated");

        return ResponseEntity.ok(result);
    }

    @PatchMapping("/activate")
    @PreAuthorize("@hospitalSecurity.canDeactivateDept(#deptId, 'ACTIVATE_DEPARTMENT')")
    public ResponseEntity<Map<String, String>> activateDepartment(@RequestParam String deptId) {

        UUID id = UUID.fromString(deptId);

        departmentService.activateDepartment(id);
        Map<String, String> result = new HashMap<>();
        result.put("message", "Department activated");

        return ResponseEntity.ok(result);
    }

    @GetMapping("/doctors")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<DeptDoctorDto>> getDeptDoctors(@RequestParam UUID deptId) {

        List<DeptDoctorDto> response = departmentService.getDeptDoctors(deptId);

        return ResponseEntity.ok(response);
    }
    
    @PutMapping("/edit")
    @PreAuthorize("@hospitalSecurity.canDeactivateDept(#request.deptId, 'EDIT_DEPARTMENT')")    
    public ResponseEntity<Map<String, String>> editDept(@RequestBody UpdateDeptDto request) {
        
        departmentService.editDepartment(request);
        Map<String, String> result = new HashMap<>();
        result.put("message", "Department updated");

        return ResponseEntity.ok(result);
    }

}
