package com.healthcare.backend.laboratory.controller;

import java.util.List;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.healthcare.backend.laboratory.dto.CreateLabRequestDto;
import com.healthcare.backend.laboratory.dto.CreateLabTestDto;
import com.healthcare.backend.laboratory.dto.LabResponseDto;
import com.healthcare.backend.laboratory.service.LaboratoryService;

@RestController 
@RequestMapping("/laboratory")
public class LaboratoryController {

    private LaboratoryService laboratoryService;

    public LaboratoryController(LaboratoryService laboratoryService){
        this.laboratoryService = laboratoryService;
    }

    @PostMapping("/create")
    @PreAuthorize("@hospitalSecurity.hasHospitalPermission(#request.hospitalId, 'CREATE_LABORATORY')")
    public ResponseEntity<String> createLaboratory(@RequestBody CreateLabRequestDto request) {
        
        String response = laboratoryService.createLaboratory(request);
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/get-all")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<LabResponseDto>> viewAllLaboratorys() {

        List<LabResponseDto> Laboratorys = laboratoryService.viewLaboratories();

        return ResponseEntity.ok(Laboratorys);
    }

    @GetMapping("/hospital")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<String>> viewHospitalLabs(@RequestParam String hospitalId) {

        UUID id = UUID.fromString(hospitalId);
        List<String> Laboratorys = laboratoryService.viewHospitalLabs(id);

        return ResponseEntity.ok(Laboratorys);
    }
    
    @GetMapping("/get/{name}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<LabResponseDto> findLaboratory(@RequestParam String name) {

        LabResponseDto response = laboratoryService.findLaboratory(name);

        return ResponseEntity.ok(response);
    }

    @PatchMapping("/deactivate/{name}")
    @PreAuthorize("@hospitalSecurity.canDeactivateLab(#labName)")
    public ResponseEntity<String> deactivateLaboratory(@PathVariable String labName){

        laboratoryService.deactivateLaboratory(labName);

        return ResponseEntity.ok(labName + "Laboratory deactivated.");
    }

    @PostMapping("/lab-test/add")
    @PreAuthorize("@hospitalSecurity.canAddOrRemoveLabTest(#labId, 'ADD_LAB_TEST')")
    public ResponseEntity<String> addLabTest(@RequestParam UUID labId, @RequestBody CreateLabTestDto request) {
        
        String response = laboratoryService.addLabTest(labId, request);
        
        return ResponseEntity.ok(response);
    }

    @PostMapping("/lab-test/remove")
    @PreAuthorize("@hospitalSecurity.canAddOrRemoveLabTest(#labTestId, 'REMOVE_LAB_TEST')")
    public ResponseEntity<String> removeLabTest(@RequestParam UUID labTestId) {
        
        String response = laboratoryService.removeLabTest(labTestId);
        
        return ResponseEntity.ok(response);
    }
    
}
